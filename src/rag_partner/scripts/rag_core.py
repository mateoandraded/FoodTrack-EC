import os
import chromadb
from chromadb.utils import embedding_functions
from dotenv import load_dotenv
from typing import List, Dict, Any, Optional

load_dotenv()

# Configuración
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CHROMA_PATH = os.path.join(BASE_DIR, "chroma_db")
COLLECTION_NAME = "nutrition_db"
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Inicialización de Cliente (Lazy loading para evitar errores al importar si no existe DB)
_client = None
_collection = None

def get_collection():
    global _client, _collection
    if _collection is not None:
        return _collection

    if not os.path.exists(CHROMA_PATH):
        raise FileNotFoundError(f"No se encuentra la base de datos en {CHROMA_PATH}. Ejecuta build_rag_db.py primero.")

    try:
        from chromadb.config import Settings

        _client = chromadb.PersistentClient(
            path=CHROMA_PATH,
            settings=Settings(anonymized_telemetry=False)
        )

        # Obtener colección SIN embedding function para queries de metadata
        _collection = _client.get_collection(name=COLLECTION_NAME)
        return _collection
    except Exception as e:
        print(f"Error inicializando ChromaDB: {e}")
        import traceback
        traceback.print_exc()
        return None

def search_nutrition(query: str, top_k: int = 5) -> List[Dict]:
    """
    Busca alimentos nutricionales basados en una consulta de texto libre.
    Usa búsqueda por nombre en metadata en lugar de embeddings.
    """
    collection = get_collection()
    if not collection:
        return []

    try:
        # Normalizar query
        query_lower = query.lower().strip()

        # Obtener todos los datos
        all_data = collection.get()

        # Buscar coincidencias por nombre
        matches = []
        if all_data and all_data['metadatas']:
            for i, meta in enumerate(all_data['metadatas']):
                nombre = str(meta.get('nombre', '')).lower()

                # Calcular similitud simple
                if query_lower in nombre or nombre in query_lower:
                    score = 1.0 if query_lower == nombre else 0.8
                else:
                    # Búsqueda por palabras
                    query_words = set(query_lower.split())
                    nombre_words = set(nombre.split())
                    common_words = query_words & nombre_words
                    if common_words:
                        score = len(common_words) / max(len(query_words), len(nombre_words))
                    else:
                        continue

                matches.append({
                    "nombre": meta.get("nombre"),
                    "descripcion": all_data['documents'][i] if 'documents' in all_data else "",
                    "macros": {
                        "calorias": meta.get("calorias"),
                        "proteina": meta.get("proteina"),
                        "carbohidratos": meta.get("carbohidratos"),
                        "grasas": meta.get("grasas"),
                        "fibra": meta.get("fibra")
                    },
                    "score": 1.0 - score  # Invertir para que menor sea mejor (como distancia)
                })

        # Ordenar por score y retornar top_k
        matches.sort(key=lambda x: x['score'])
        return matches[:top_k]

    except Exception as e:
        print(f"Error durante la búsqueda: {e}")
        import traceback
        traceback.print_exc()
        return []

def enrich_meal(food_name: str) -> Optional[Dict]:
    """
    Busca un alimento específico para enriquecer datos.
    Usa búsqueda por nombre en metadata.
    """
    collection = get_collection()
    if not collection:
        return None

    try:
        # Normalizar nombre
        food_name_lower = food_name.lower().strip()

        # Obtener todos los datos
        all_data = collection.get()

        # Buscar coincidencia exacta primero
        if all_data and all_data['metadatas']:
            for meta in all_data['metadatas']:
                nombre = str(meta.get('nombre', '')).lower()
                if nombre == food_name_lower:
                    return {
                        "nombre": meta.get("nombre"),
                        "macros": {
                            "calorias": meta.get("calorias"),
                            "proteina": meta.get("proteina"),
                            "carbohidratos": meta.get("carbohidratos"),
                            "grasas": meta.get("grasas"),
                            "fibra": meta.get("fibra")
                        },
                        "match_type": "exact"
                    }

        # Si no hay coincidencia exacta, usar búsqueda por similitud
        results = search_nutrition(food_name, top_k=1)
        if results:
            best_match = results[0]
            return {
                "nombre": best_match["nombre"],
                "macros": best_match["macros"],
                "match_type": "semantic"
            }

    except Exception as e:
        print(f"Error en enrich_meal: {e}")
        import traceback
        traceback.print_exc()

    return None
