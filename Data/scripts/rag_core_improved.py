"""
Sistema RAG mejorado con búsqueda vectorial REAL usando embeddings de OpenAI.
Incluye caché para reducir costos de API.
"""
import os
import chromadb
from chromadb.utils import embedding_functions
from dotenv import load_dotenv
from typing import List, Dict, Any, Optional
import hashlib
import json
from functools import lru_cache

load_dotenv()

# Configuración
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CHROMA_PATH = os.path.join(BASE_DIR, "chroma_db")
COLLECTION_NAME = "nutrition_db"
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Cache en memoria para queries frecuentes (evita costos de API)
QUERY_CACHE = {}
CACHE_MAX_SIZE = 1000

# Inicialización de Cliente (Lazy loading)
_client = None
_collection = None
_embedding_function = None


def get_embedding_function():
    """Obtiene la función de embedding de OpenAI (con caché)"""
    global _embedding_function
    if _embedding_function is not None:
        return _embedding_function

    if not OPENAI_API_KEY:
        raise ValueError("OPENAI_API_KEY no configurada")

    _embedding_function = embedding_functions.OpenAIEmbeddingFunction(
        api_key=OPENAI_API_KEY,
        model_name="text-embedding-3-small"
    )
    return _embedding_function


def get_collection():
    """Obtiene la colección de ChromaDB (con lazy loading)"""
    global _client, _collection
    if _collection is not None:
        return _collection

    if not os.path.exists(CHROMA_PATH):
        raise FileNotFoundError(
            f"No se encuentra la base de datos en {CHROMA_PATH}. "
            f"Ejecuta build_rag_db.py primero."
        )

    try:
        from chromadb.config import Settings

        _client = chromadb.PersistentClient(
            path=CHROMA_PATH,
            settings=Settings(
                anonymized_telemetry=False,
                allow_reset=False  # Seguridad: no permitir reset accidental
            )
        )

        # Obtener colección CON embedding function para búsqueda semántica
        _collection = _client.get_collection(
            name=COLLECTION_NAME,
            embedding_function=get_embedding_function()
        )
        return _collection

    except Exception as e:
        print(f"Error inicializando ChromaDB: {e}")
        import traceback
        traceback.print_exc()
        return None


def _get_cache_key(query: str, top_k: int) -> str:
    """Genera una clave de caché para la query"""
    cache_str = f"{query.lower().strip()}_{top_k}"
    return hashlib.md5(cache_str.encode()).hexdigest()


def search_nutrition_semantic(query: str, top_k: int = 5, use_cache: bool = True) -> List[Dict]:
    """
    Búsqueda SEMÁNTICA usando embeddings vectoriales de ChromaDB.

    Esta es la versión MEJORADA que usa búsqueda vectorial real.
    Permite encontrar platos similares aunque no coincida el texto exacto.

    Ejemplo:
        query="comida con pescado y cebolla"
        Encuentra: Ceviche, Encebollado, Corviche (aunque no contengan esas palabras)

    Args:
        query: Texto de búsqueda
        top_k: Número de resultados a retornar
        use_cache: Si True, usa caché para reducir llamadas a API

    Returns:
        Lista de diccionarios con información nutricional
    """
    # 1. Revisar caché primero
    cache_key = _get_cache_key(query, top_k)
    if use_cache and cache_key in QUERY_CACHE:
        print(f"[CACHE HIT] Query: {query}")
        return QUERY_CACHE[cache_key]

    collection = get_collection()
    if not collection:
        return []

    try:
        # 2. Realizar búsqueda vectorial REAL con ChromaDB
        # ChromaDB generará el embedding de la query automáticamente
        results = collection.query(
            query_texts=[query],  # ChromaDB generará embedding internamente
            n_results=top_k,
            include=["documents", "metadatas", "distances"]
        )

        # 3. Procesar resultados
        matches = []
        if results and results['metadatas'] and results['metadatas'][0]:
            for i, meta in enumerate(results['metadatas'][0]):
                distance = results['distances'][0][i] if results['distances'] else 0

                matches.append({
                    "nombre": meta.get("nombre"),
                    "descripcion": results['documents'][0][i] if results['documents'] else "",
                    "tipo": meta.get("Tipo_Plato", "General"),
                    "macros": {
                        "calorias": float(meta.get("calorias", 0)),
                        "proteina": float(meta.get("proteina", 0)),
                        "carbohidratos": float(meta.get("carbohidratos", 0)),
                        "grasas": float(meta.get("grasas", 0)),
                        "fibra": float(meta.get("fibra", 0))
                    },
                    "score": distance,  # Menor distancia = mejor match
                    "match_type": "semantic"
                })

        # 4. Guardar en caché (limitar tamaño)
        if use_cache:
            if len(QUERY_CACHE) >= CACHE_MAX_SIZE:
                # Eliminar 20% más antiguos (FIFO simple)
                items_to_remove = list(QUERY_CACHE.keys())[:CACHE_MAX_SIZE // 5]
                for key in items_to_remove:
                    QUERY_CACHE.pop(key, None)

            QUERY_CACHE[cache_key] = matches

        return matches

    except Exception as e:
        print(f"Error en búsqueda semántica: {e}")
        import traceback
        traceback.print_exc()

        # Fallback a búsqueda simple si falla la vectorial
        print("[FALLBACK] Usando búsqueda por metadata...")
        return _search_fallback(query, top_k)


def _search_fallback(query: str, top_k: int = 5) -> List[Dict]:
    """
    Búsqueda de respaldo usando metadata (sin embeddings).
    Se usa cuando la búsqueda vectorial falla.
    """
    collection = get_collection()
    if not collection:
        return []

    try:
        query_lower = query.lower().strip()
        all_data = collection.get()

        matches = []
        if all_data and all_data['metadatas']:
            for i, meta in enumerate(all_data['metadatas']):
                nombre = str(meta.get('nombre', '')).lower()

                # Similitud simple por palabras
                if query_lower in nombre or nombre in query_lower:
                    score = 0.1 if query_lower == nombre else 0.3
                else:
                    query_words = set(query_lower.split())
                    nombre_words = set(nombre.split())
                    common_words = query_words & nombre_words
                    if common_words:
                        score = 0.5 * (1 - len(common_words) / max(len(query_words), len(nombre_words)))
                    else:
                        continue

                matches.append({
                    "nombre": meta.get("nombre"),
                    "descripcion": all_data['documents'][i] if 'documents' in all_data else "",
                    "tipo": meta.get("Tipo_Plato", "General"),
                    "macros": {
                        "calorias": float(meta.get("calorias", 0)),
                        "proteina": float(meta.get("proteina", 0)),
                        "carbohidratos": float(meta.get("carbohidratos", 0)),
                        "grasas": float(meta.get("grasas", 0)),
                        "fibra": float(meta.get("fibra", 0))
                    },
                    "score": score,
                    "match_type": "fallback"
                })

        matches.sort(key=lambda x: x['score'])
        return matches[:top_k]

    except Exception as e:
        print(f"Error en fallback: {e}")
        return []


def enrich_meal(food_name: str) -> Optional[Dict]:
    """
    Busca un alimento específico para enriquecer datos.
    Usa búsqueda semántica con fallback a exacta.

    Args:
        food_name: Nombre del plato a buscar

    Returns:
        Diccionario con información nutricional o None
    """
    try:
        # Primero: Búsqueda semántica (más flexible)
        results = search_nutrition_semantic(food_name, top_k=1, use_cache=True)

        if results and len(results) > 0:
            best_match = results[0]

            # Si el score es muy bueno (< 0.2), considerarlo confiable
            if best_match['score'] < 0.2:
                return {
                    "nombre": best_match["nombre"],
                    "macros": best_match["macros"],
                    "match_type": "semantic_high_confidence",
                    "score": best_match["score"]
                }
            else:
                return {
                    "nombre": best_match["nombre"],
                    "macros": best_match["macros"],
                    "match_type": "semantic_low_confidence",
                    "score": best_match["score"]
                }

        return None

    except Exception as e:
        print(f"Error en enrich_meal: {e}")
        return None


def clear_cache():
    """Limpia el caché de queries (útil para testing)"""
    global QUERY_CACHE
    QUERY_CACHE.clear()
    print("Caché limpiado")


def get_cache_stats() -> Dict[str, Any]:
    """Obtiene estadísticas del caché"""
    return {
        "cache_size": len(QUERY_CACHE),
        "max_size": CACHE_MAX_SIZE,
        "usage_percent": (len(QUERY_CACHE) / CACHE_MAX_SIZE) * 100
    }


# Para compatibilidad con código antiguo
search_nutrition = search_nutrition_semantic
