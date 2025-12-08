# -*- coding: utf-8 -*-
from pathlib import Path
from dotenv import load_dotenv
from openai import OpenAI
import os, base64, mimetypes

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None

def _file_to_data_url(path: str) -> str:
    mime, _ = mimetypes.guess_type(path)
    if not mime:
        mime = "image/jpeg"
    b64 = base64.b64encode(Path(path).read_bytes()).decode("utf-8")
    return f"data:{mime};base64,{b64}"

def gpt_vision_describe(image_path: str) -> str:
    if client is None:
        return "(GPT visión deshabilitado: falta OPENAI_API_KEY)"
    data_url = _file_to_data_url(image_path)
    resp = client.responses.create(
        model="gpt-4o-mini",
        input=[
            {"type":"input_text","text":
             "Describe qué comida aparece en la imagen (si no es ecuatoriana también dilo). "
             "Incluye ingredientes probables, región aproximada y un resumen nutricional breve (4–6 líneas)."},
            {"type":"input_image","image_url": data_url}
        ]
    )
    return resp.output_text.strip()

def gpt_text_from_labels(labels: list[str]) -> str:
    if client is None:
        return "(GPT deshabilitado: falta OPENAI_API_KEY)"
    prompt = (
        "Eres experto en gastronomía ecuatoriana y nutrición.\n"
        f"Se identificó: {', '.join(labels)}.\n"
        "Describe ingredientes, región y un resumen nutricional breve en español."
    )
    resp = client.responses.create(model="gpt-4o-mini", input=prompt, temperature=0.7, max_output_tokens=350)
    return resp.output_text.strip()
