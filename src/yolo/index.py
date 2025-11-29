# -*- coding: utf-8 -*-
from pathlib import Path
from ultralytics import YOLO
import argparse, json, cv2

from src.common.paths import IMAGES_DIR, YOLO_MODEL, YOLO_OUT
from src.yolo.preprocess import preprocess_image

def run(image_path: str, conf: float = 0.55, min_conf: float = 0.35, model_path: str | None = None):
    p = Path(image_path)
    if not p.exists():
        raise FileNotFoundError(f"No existe la imagen: {p}")

    processed = preprocess_image(str(p))
    model = YOLO(str(model_path or YOLO_MODEL))
    results = list(model.predict(source=processed, conf=conf, device="cpu", verbose=False))

    labels_conf = []
    out_img = None

    if results:
        r = results[0]
        # GUARDAR IMAGEN ANOTADA  👇
        YOLO_OUT.mkdir(parents=True, exist_ok=True)
        vis = r.plot()  # BGR np.array
        out_img = YOLO_OUT / f"{p.stem}_yolo.jpg"
        cv2.imwrite(str(out_img), vis)

        if r.boxes is not None and len(r.boxes) > 0:
            xyxy = r.boxes.xyxy.cpu().tolist()
            confs = r.boxes.conf.cpu().tolist()
            clss  = r.boxes.cls.cpu().tolist()
            for (x1,y1,x2,y2), c, k in zip(xyxy, confs, clss):
                labels_conf.append({
                    "bbox_xyxy": [float(x1), float(y1), float(x2), float(y2)],
                    "conf": float(c),
                    "class_id": int(k),
                    "class_name": r.names.get(int(k), str(int(k)))
                })

    # únicos ordenados por confianza
    seen, labels = set(), []
    for it in sorted(labels_conf, key=lambda d: d["conf"], reverse=True):
        n = it["class_name"]
        if n not in seen:
            seen.add(n); labels.append(n)

    # guardar JSON
    out_json = YOLO_OUT / f"{p.stem}_pipeline.json"
    payload = {
        "image": str(p),
        "source": "yolo",
        "conf": conf,
        "min_conf": min_conf,
        "platos_detectados": labels,
        "detalles": labels_conf,
        "annotated_image": str(out_img) if out_img else None
    }
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"OK: {p.name} → {out_img.name if out_img else '(sin .jpg)'} / {out_json.name}")
    return payload

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--image", default=str(IMAGES_DIR / "test1.jpg"))
    ap.add_argument("--model", default=str(YOLO_MODEL))
    ap.add_argument("--conf", type=float, default=0.55)
    ap.add_argument("--min-conf", type=float, default=0.35)
    args = ap.parse_args()
    run(args.image, conf=args.conf, min_conf=args.min_conf, model_path=args.model)

if __name__ == "__main__":
    main()
