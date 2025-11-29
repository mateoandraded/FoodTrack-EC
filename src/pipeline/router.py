# -*- coding: utf-8 -*-
from pathlib import Path
import argparse, json

from src.common.paths import IMAGES_DIR, YOLO_MODEL, YOLO_OUT, VGG_MODEL
from src.yolo.preprocess import preprocess_image
from ultralytics import YOLO
from src.vgg.vgg_classifier import VGGClassifier

def run_router(image_path: str, yolo_conf=0.55, yolo_min_conf=0.35, vgg_topk=3):
    p = Path(image_path)
    if not p.exists():
        raise FileNotFoundError(p)

    # 1) YOLO
    processed = preprocess_image(str(p))
    yolo = YOLO(str(YOLO_MODEL))
    results = list(yolo.predict(source=processed, conf=yolo_conf, device="cpu", verbose=False))

    labels_conf = []
    if results:
        r = results[0]
        if r.boxes is not None and len(r.boxes) > 0:
            for cls_id, score in zip(r.boxes.cls, r.boxes.conf):
                labels_conf.append((yolo.names[int(cls_id)], float(score)))

    # Heurística: vacío o baja confianza
    yolo_ok = (len(labels_conf) > 0 and max(c for _, c in labels_conf) >= yolo_min_conf)

    # 2) Si YOLO no convence, usa VGG en la imagen completa
    if not yolo_ok:
        clf = VGGClassifier(str(VGG_MODEL))
        topk = clf.topk(str(p), k=vgg_topk)
        payload = {
            "router_source": "vgg_fallback",
            "yolo_conf": yolo_conf,
            "yolo_min_conf": yolo_min_conf,
            "yolo_raw": [{"label": n, "score": c} for n, c in labels_conf],
            "vgg_topk": [{"label": n, "score": s} for n, s in topk]
        }
    else:
        # YOLO válido
        # únicos por orden de confianza
        seen, labels = set(), []
        for n, c in sorted(labels_conf, key=lambda t: t[1], reverse=True):
            if n not in seen:
                seen.add(n); labels.append(n)
        payload = {
            "router_source": "yolo",
            "yolo_conf": yolo_conf,
            "yolo_min_conf": yolo_min_conf,
            "yolo_labels": labels,
            "yolo_raw": [{"label": n, "score": c} for n, c in labels_conf]
        }

    YOLO_OUT.mkdir(parents=True, exist_ok=True)
    out_json = YOLO_OUT / f"{p.stem}_router.json"
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Router OK → {out_json}")
    return payload

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--image", default=str(IMAGES_DIR / "test1.jpg"))
    ap.add_argument("--yolo-conf", type=float, default=0.55)
    ap.add_argument("--yolo-min-conf", type=float, default=0.35)
    ap.add_argument("--vgg-topk", type=int, default=3)
    args = ap.parse_args()
    run_router(args.image, yolo_conf=args.yolo_conf, yolo_min_conf=args.yolo_min_conf, vgg_topk=args.vgg_topk)

if __name__ == "__main__":
    main()
