# scripts/rag_core.py
import os
import json
import re
from typing import List, Dict, Any, Optional

from dotenv import load_dotenv
load_dotenv()

import chromadb
from chromadb.utils import embedding_functions
from openai import OpenAI

OPENAI_KEY = os.getenv("OPENAI_API_KEY")
CHROMA_PATH = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")
COLLECTION_NAME = "nutrition_db"

# Inicializa clientes
_openai_client = OpenAI(api_key=OPENAI_KEY)
_chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)
# Nota: la colección fue creada con la misma OpenAIEmbeddingFunction en build_index
collection = _chroma_client.get_collection(COLLECTION_NAME)

# --- Clasificador simple por reglas (rápido y sin costo extra) ---
PROTEINAS = {
    "res": ["res", "carne", "costilla", "mondongo", "bistec", "chuleta", "hornado"],
    "cerdo": ["cerdo", "puerco", "chuleta", "cochino", "chancho"],
    "pollo": ["pollo", "pavo"],
    "pescado": ["pescado", "corvina", "tilapia", "merluza", "concha", "conchas"],
    "mariscos": ["marisco", "mariscos", "cangrejo", "camarón", "camarones", "concha", "conchas", "conchaperl?"],
    "vegetariano": ["vegetariano", "vegano", "sin carne", "sin carne"]
}

TIPOS_PLATO = {
    "sopa": ["sopa", "caldo", "consomé"],
    "seco": ["seco", "secos", "seco/"],
    "aperitivo": ["aperitivo", "entrada", "picada"],
    "postre": ["postre", "dulce"],
    "bebida": ["bebida", "jugos", "licuado"],
    "ensalada": ["ensalada"]
}

CARBS = {
    "yuca": ["yuca", "mandioca", "cassava"],
    "arroz": ["arroz"],
    "papa": ["papa", "patata"],
    "plátano verde": ["plátano verde", "platano verde", "verde"],
    "choclo": ["choclo", "maíz", "maiz"],
    "frijol": ["frijol", "frejol", "fréjol", "frijoles", "frejoles"]
}

def _match_dict(mapping: Dict[str, List[str]], text: str) -> Optional[str]:
    text = text.lower()
    for key, variants in mapping.items():
        for v in variants:
            if v in text:
                return key
    return None

def classify_query(query: str) -> Dict[str, Optional[str]]:
    q = query.lower()
    tipo_proteina = _match_dict(PROTEINAS, q)
    tipo_plato = _match_dict(TIPOS_PLATO, q)
    carbohidrato = _match_dict(CARBS, q)
    return {"tipo_proteina": tipo_proteina, "tipo_plato": tipo_plato, "carbohidrato": carbohidrato}

# --- rerank helper ---
def rerank_results(results: Dict[str, Any], query_lower: str):
    scored = []
    docs = results.get("documents", [[]])[0]
    metas = results.get("metadatas", [[]])[0]
    dists = results.get("distances", [[]])[0]
    for i, doc in enumerate(docs):
        meta = metas[i]
        score = dists[i]
        # Boost cuando el nombre contiene palabras de la query
        if any(w in meta.get("nombre", "").lower() for w in query_lower.split()):
            score *= 0.8
        # Penaliza si chunk_type existe y no es overview (si tienes ese campo)
        if meta.get("chunk_type") == "overview":
            score *= 0.9
        scored.append({"doc": doc, "meta": meta, "score": score})
    scored.sort(key=lambda x: x["score"])
    # Unificar por receta (nombre)
    seen = set()
    unique = []
    for item in scored:
        name = item["meta"].get("nombre")
        if name not in seen:
            seen.add(name)
            unique.append(item)
    return unique

# --- SEARCH ---
def search_nutrition(query: str, top_k: int = 5):
    """
    Retorna top_k resultados relevantes como lista de dicts:
    {
      "nombre": ...,
      "Tipo_Plato": ...,
      "Tipo_Proteina": ...,
      "calorias": ...,
      "proteina": ...,
      "carbohidratos": ...,
      "grasas": ...,
      "fibra": ...,
      "contenido": <texto original indexado>,
      "score": <distancia>
    }
    """
    filters = classify_query(query)
    where_clause = None
    where_clauses = []
    if filters.get("tipo_proteina"):
        where_clauses.append({"Tipo_Proteina": filters["tipo_proteina"].title()})
    if filters.get("tipo_plato"):
        where_clauses.append({"Tipo_Plato": filters["tipo_plato"].title()})
    if len(where_clauses) == 1:
        where_clause = where_clauses[0]
    elif len(where_clauses) > 1:
        where_clause = {"$and": where_clauses}

    # Construir consulta semántica (dar peso al carbohidrato detectado)
    semantic_query = query
    if filters.get("carbohidrato"):
        semantic_query = f"{query} {filters['carbohidrato']}"

    # Ejecutar query en Chroma
    n_results = max(30, top_k * 6)
    results = collection.query(
        query_texts=[semantic_query],
        n_results=n_results,
        where=where_clause
    )

    reranked = rerank_results(results, query.lower())
    final = []
    for item in reranked[:top_k]:
        m = item["meta"]
        final.append({
            "nombre": m.get("nombre"),
            "Tipo_Plato": m.get("Tipo_Plato"),
            "Tipo_Proteina": m.get("Tipo_Proteina"),
            "calorias": m.get("calorias"),
            "proteina": m.get("proteina"),
            "carbohidratos": m.get("carbohidratos"),
            "grasas": m.get("grasas"),
            "fibra": m.get("fibra"),
            "contenido": item["doc"],
            "relevance_score": item["score"]
        })
    return final

# --- ENRICH ---
def enrich_meal(food_name: str):
    """
    Busca la receta por nombre exacto (where) y devuelve el primer match con metadatos.
    Si no encuentra, hace una búsqueda semántica corta.
    """
    # 1) intento exacto
    results = collection.query(query_texts=[food_name], n_results=3, where={"nombre": food_name})
    if results and results["documents"][0]:
        meta = results["metadatas"][0][0]
        return {
            "nombre": meta.get("nombre"),
            "Tipo_Plato": meta.get("Tipo_Plato"),
            "Tipo_Proteina": meta.get("Tipo_Proteina"),
            "carbohidrato_base": meta.get("carbohidrato_base", None),
            "nutricion": {
                "calorias": meta.get("calorias"),
                "proteina": meta.get("proteina"),
                "carbohidratos": meta.get("carbohidratos"),
                "grasas": meta.get("grasas"),
                "fibra": meta.get("fibra"),
            },
            "contenido": results["documents"][0][0]
        }
    # 2) semántico
    results = collection.query(query_texts=[food_name], n_results=3)
    if results and results["documents"][0]:
        meta = results["metadatas"][0][0]
        return {
            "nombre": meta.get("nombre"),
            "Tipo_Plato": meta.get("Tipo_Plato"),
            "Tipo_Proteina": meta.get("Tipo_Proteina"),
            "carbohidrato_base": meta.get("carbohidrato_base", None),
            "nutricion": {
                "calorias": meta.get("calorias"),
                "proteina": meta.get("proteina"),
                "carbohidratos": meta.get("carbohidratos"),
                "grasas": meta.get("grasas"),
                "fibra": meta.get("fibra"),
            },
            "contenido": results["documents"][0][0]
        }
    return None
