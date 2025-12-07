
from __future__ import annotations

from src.common.env import ROOT  # importa para disparar la carga del .env
import os

# -*- coding: utf-8 -*-

from pathlib import Path
from typing import Optional, Union, Dict, Any, List
import uuid, cv2, numpy as np, time, os

from ultralytics import YOLO
from src.common.paths import YOLO_MODEL, VGG_MODEL, TEMP_DIR
from src.yolo.preprocess import preprocess_image
from src.vgg.vgg_classifier import VGGClassifier

ImageLike = Union[str, Path]

def _unique_by_order(names: List[str]) -> List[str]:
    seen, out = set(), []
    for n in names:
        if n not in seen:
            seen.add(n); out.append(n)
    return out

def process_image_json(
    image: ImageLike,
    *,
    yolo_weights: Optional[ImageLike] = None,
    vgg_weights: Optional[ImageLike] = None,
    yolo_conf: float = 0.55,
    yolo_min_conf: float = 0.35,
    vgg_topk: int = 1,
    vgg_fallback_min_top1: float = 0.50,
    classify_crops: bool = True,
    with_rag: bool = False,
) -> Dict[str, Any]:
    """
    Entrada: ruta a imagen.
    Salida: dict puro (serializable a JSON) con:
      - mode: "yolo+vgg" | "yolo" | "vgg_fallback"
      - yolo: {labels, raw:[{bbox[x1,y1,x2,y2], conf, class_id, class_name, (vgg_label, vgg_score)}], conf, min_conf}
      - vgg_fallback (si aplica): {topk:[{label,score}], min_top1, decision:"vgg_accept"|"unknown"}
      - rag (si with_rag=True y hay plato): JSON del RAG (rag+gpt o rag)
      - meta: tiempos ms
    No escribe archivos públicos.
    """
    t0 = time.time()
    img_path = Path(image)
    if not img_path.exists():
        raise FileNotFoundError(str(img_path))

    yolo_w = str(yolo_weights or YOLO_MODEL)
    vgg_w  = str(vgg_weights or VGG_MODEL)

    # Verificar que los modelos existan
    if not os.path.exists(yolo_w):
        raise FileNotFoundError(f"Modelo YOLO no encontrado en: {yolo_w}. Descarga el archivo best.pt y colócalo en models/yolo/")
    
    t_pre = time.time()
    processed_path = preprocess_image(str(img_path))
    t1 = time.time()

    yolo = YOLO(yolo_w)
    results = list(yolo.predict(source=processed_path, conf=yolo_conf, device="cpu", verbose=False))
    dets: List[Dict[str, Any]] = []
    if results:
        r = results[0]
        if r.boxes is not None and len(r.boxes) > 0:
            xyxy = r.boxes.xyxy.cpu().numpy().astype(int)
            confs = r.boxes.conf.cpu().numpy()
            clss  = r.boxes.cls.cpu().numpy().astype(int)
            names = r.names
            for (x1,y1,x2,y2), c, k in zip(xyxy, confs, clss):
                dets.append({
                    "bbox": [int(x1), int(y1), int(x2), int(y2)],
                    "conf": float(c),
                    "class_id": int(k),
                    "class_name": names.get(int(k), str(int(k))),
                })
    t2 = time.time()

    yolo_ok = (len(dets) > 0 and max(d["conf"] for d in dets) >= yolo_min_conf)

    payload: Dict[str, Any] = {
        "mode": None,
        "image": str(img_path),
        "yolo": {
            "labels": _unique_by_order([d["class_name"] for d in sorted(dets, key=lambda x: x["conf"], reverse=True)]),
            "raw": dets,
            "conf": yolo_conf,
            "min_conf": yolo_min_conf,
        },
        "meta": {}
    }

    _tmp_files: List[Path] = []
    vgg_available = os.path.exists(vgg_w)

    try:
        if not yolo_ok:
            if vgg_available:
                try:
                    clf = VGGClassifier(vgg_w)
                    topk = clf.topk(str(img_path), k=max(1, vgg_topk))
                    top1_lbl, top1_sc = topk[0]
                    decision = "unknown" if top1_sc < vgg_fallback_min_top1 else "vgg_accept"
                    payload["mode"] = "vgg_fallback"
                    payload["vgg_fallback"] = {
                        "topk": [{"label": n, "score": s} for n, s in topk],
                        "min_top1": vgg_fallback_min_top1,
                        "decision": decision
                    }
                except Exception as e:
                    payload["mode"] = "yolo"
                    payload["vgg_fallback"] = {"error": f"VGG model error: {str(e)}"}
            else:
                payload["mode"] = "yolo"
                payload["vgg_fallback"] = {"error": "VGG model not available"}
        else:
            payload["mode"] = "yolo+vgg" if (classify_crops and vgg_available) else "yolo"
            if classify_crops and vgg_available:
                try:
                    clf = VGGClassifier(vgg_w)
                    img_bgr = cv2.imread(str(img_path))
                    for d in dets:
                        x1,y1,x2,y2 = d["bbox"]
                        crop = img_bgr[max(0,y1):max(0,y2), max(0,x1):max(0,x2)]
                        if crop.size > 0:
                            tmp = TEMP_DIR / f"crop_{uuid.uuid4().hex}.jpg"
                            tmp.parent.mkdir(parents=True, exist_ok=True)
                            cv2.imwrite(str(tmp), crop)
                            _tmp_files.append(tmp)
                            topk = clf.topk(str(tmp), k=max(1, vgg_topk))
                            d["vgg_label"] = topk[0][0]
                            d["vgg_score"] = float(topk[0][1])
                        else:
                            d["vgg_label"] = None
                            d["vgg_score"] = None
                except Exception as e:
                    payload["mode"] = "yolo"
                    for d in dets:
                        d["vgg_label"] = None
                        d["vgg_score"] = None
    finally:
        for p in _tmp_files:
            try:
                os.remove(p)
            except Exception:
                pass

    t3 = time.time()
    payload["meta"] = {
        "timings_ms": {
            "preprocess": round((t1 - t_pre) * 1000, 2),
            "yolo_infer": round((t2 - t1) * 1000, 2),
            "post_vgg":   round((t3 - t2) * 1000, 2),
            "total":      round((t3 - t0) * 1000, 2),
        }
    }

    if with_rag:
        try:
            dish, score = None, None
            if payload["mode"] == "yolo+vgg" and payload["yolo"]["raw"]:
                top = sorted(payload["yolo"]["raw"], key=lambda d: float(d.get("vgg_score", d["conf"] or 0.0)), reverse=True)[0]
                dish = top.get("vgg_label") or top.get("class_name")
                score = float(top.get("vgg_score") or top.get("conf") or 0.0)
            elif payload["mode"] == "vgg_fallback":
                top = payload["vgg_fallback"]["topk"][0]
                dish, score = top["label"], float(top["score"])
            elif payload["mode"] == "yolo" and payload["yolo"]["raw"]:
                top = max(payload["yolo"]["raw"], key=lambda d: d["conf"])
                dish, score = top["class_name"], float(top["conf"])

            if dish:
                from src.rag.rag_integration import rag_analyze
                payload["rag"] = rag_analyze(dish, score)
            else:
                payload["rag"] = {"source": "rag", "found": False, "reason": "no_dish"}
        except Exception as e:
            payload["rag"] = {"source": "rag", "error": str(e)}

    return payload


def process_image_bytes_json(image_bytes: bytes, **kwargs) -> Dict[str, Any]:
    """
    Variante para uploads (bytes de imagen).
    No escribe salidas; solo retorna JSON.
    """
    arr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Bytes no corresponden a una imagen válida")

    tmp = TEMP_DIR / f"upload_{uuid.uuid4().hex}.jpg"
    tmp.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(tmp), img)
    return process_image_json(str(tmp), **kwargs)


if __name__ == "__main__":
    import argparse, json

    ap = argparse.ArgumentParser(description="Pipeline YOLO → (VGG crops) con fallback VGG. Salida 100% JSON.")
    ap.add_argument("--image", required=True, help="Ruta a la imagen (ej: data/images/test1.jpg)")
    ap.add_argument("--yolo", dest="yolo_weights", help="Ruta a best.pt (default: models/yolo/best.pt)")
    ap.add_argument("--vgg",  dest="vgg_weights",  help="Ruta a pesos VGG .h5 (default: models/vgg/vgg16_food_ec_best_tf.h5)")

    ap.add_argument("--yolo-conf", type=float, default=0.55)
    ap.add_argument("--yolo-min-conf", type=float, default=0.35)
    ap.add_argument("--vgg-topk", type=int, default=1)
    ap.add_argument("--vgg-min-top1", type=float, default=0.50)

    g = ap.add_mutually_exclusive_group()
    g.add_argument("--classify-crops", dest="classify_crops", action="store_true",  help="(default)")
    g.add_argument("--no-classify-crops", dest="classify_crops", action="store_false", help="NO clasificar recortes YOLO con VGG")
    ap.set_defaults(classify_crops=True)

    ap.add_argument("--with-rag", action="store_true", help="Agrega análisis RAG+GPT al JSON")

    args = ap.parse_args()

    result = process_image_json(
        args.image,
        yolo_weights=args.yolo_weights,
        vgg_weights=args.vgg_weights,
        yolo_conf=args.yolo_conf,
        yolo_min_conf=args.yolo_min_conf,
        vgg_topk=args.vgg_topk,
        vgg_fallback_min_top1=args.vgg_min_top1,
        classify_crops=args.classify_crops,
        with_rag=args.with_rag,
    )

    print(json.dumps(result, ensure_ascii=False, indent=2))
