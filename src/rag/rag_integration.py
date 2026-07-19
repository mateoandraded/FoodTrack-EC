
from __future__ import annotations


from src.common.env import ROOT  # importa para disparar la carga del .env
import os


from typing import Dict, Any
import os
from openai import OpenAI

from src.rag.adapter import ensure_db, rag_lookup

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None

def rag_analyze(label: str, confidence: float) -> Dict[str, Any]:
    ensure_db(False)

    hit = rag_lookup(label)
    if not hit:
        return {"source": "rag", "query": label, "confidence": confidence, "found": False, "error": "no_match"}

    macros = hit.get("macros", {})
    name = hit.get("nombre", label)
    match_type = hit.get("match_type", "unknown")

    if client is None:
        analysis = "(GPT deshabilitado: falta OPENAI_API_KEY)"
    else:
        prompt = f"""
Usa exclusivamente el siguiente contexto (no inventes):
Plato: {name}
Match: {match_type}
Calorías: {macros.get('calorias')}
Proteína (g): {macros.get('proteina')}
Carbohidratos (g): {macros.get('carbohidratos')}
Grasas (g): {macros.get('grasas')}
Fibra (g): {macros.get('fibra')}

Tareas:
1) Resume nutrientes clave.
2) Perfil del plato (ligero/fuerte/balanceado…).
3) Sugerencias saludables no prescriptivas.
En 4–6 líneas, español claro.
"""
        resp = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}]
        )
        analysis = resp.choices[0].message.content.strip()

    return {
        "source": "rag+gpt" if client else "rag",
        "query": label,
        "name": name,
        "match_type": match_type,
        "confidence": confidence,
        "context_used": {"macros": macros},
        "analysis": analysis
    }
