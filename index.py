# index.py (en la raíz de FOODTRACK)
import json
from src.pipeline.api import process_image_json  # <- API

def main():
    # Cambia la ruta si quieres otra imagen
    image_path = "data/images/test10.jpg"

    result = process_image_json(
        image=image_path,
        yolo_conf=0.55,
        yolo_min_conf=0.35,
        vgg_topk=1,
        vgg_fallback_min_top1=0.50,
        classify_crops=True,   # True: VGG etiqueta cada bbox de YOLO
    )

    # imprime exactamente lo que devolvería tu backend
    print(json.dumps(result, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
