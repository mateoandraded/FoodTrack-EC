# -*- coding: utf-8 -*-
import os, base64, json
from pathlib import Path
from dotenv import load_dotenv
from openai import OpenAI

from src.common.paths import VGG_MODEL, IMAGES_DIR
from src.vgg.vgg_classifier import VGGClassifier, CLASS_NAMES

# ---- entorno (.env) ----
ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

CONF_THRESHOLD = 0.60
OPENAI_MODEL_TEXT = "gpt-4o-mini"
OPENAI_MODEL_VISION = "gpt-4o-mini"

def _encode_image_to_data_url(path: str):
    b = Path(path).read_bytes()
    b64 = base64.b64encode(b).decode("utf-8")
    ext = Path(path).suffix.replace(".", "").lower()
    return f"data:image/{ext};base64,{b64}"

def _get_openai():
    if not OPENAI_API_KEY:
        raise RuntimeError("Falta OPENAI_API_KEY en .env")
    return OpenAI(api_key=OPENAI_API_KEY)

def gpt_text_analysis(dish_name: str, topk=None):
    client = _get_openai()
    resumen = ""
    if topk:
        resumen = "\nPredicciones: " + ", ".join([f"{n} ({p:.2f})" for n,p in topk])
    prompt = f"""
Eres un experto en gastronomía ecuatoriana.
Plato: **{dish_name}**
{resumen}

Tareas:
1) Origen y región del plato.
2) Perfil nutricional general (breve).
3) Sugerencias amigables (no prescriptivas).
"""
    resp = client.responses.create(model=OPENAI_MODEL_TEXT, input=prompt)
    return resp.output_text.strip()

def gpt_vision_analysis(image_path: str):
    client = _get_openai()
    data_url = _encode_image_to_data_url(image_path)
    resp = client.responses.create(
        model=OPENAI_MODEL_VISION,
        input=[
            {"type":"input_text","text":"Identifica el plato ecuatoriano de la imagen y explica su origen y un resumen nutricional general."},
            {"type":"input_image","image_url": data_url}
        ]
    )
    return resp.output_text.strip()

def analyze_food(image_path: str, weights_path: str = str(VGG_MODEL), threshold: float = CONF_THRESHOLD):
    clf = VGGClassifier(weights_path)
    top3 = clf.topk(image_path, k=3)
    top1, score = top3[0]
    if score >= threshold:
        analysis = gpt_text_analysis(top1, topk=top3)
        source = "vgg + gpt_text"
    else:
        analysis = gpt_vision_analysis(image_path)
        source = "gpt_vision_fallback"
    return {
        "image": image_path,
        "source": source,
        "threshold": threshold,
        "top3": [{"label": n, "score": s} for n, s in top3],
        "analysis_markdown": analysis
    }

if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default=str(VGG_MODEL))
    ap.add_argument("--image", default=str(IMAGES_DIR / "test1.jpg"))
    ap.add_argument("--threshold", type=float, default=CONF_THRESHOLD)
    args = ap.parse_args()
    res = analyze_food(args.image, args.model, args.threshold)
    print(json.dumps(res, ensure_ascii=False, indent=2))
