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
    
    if not OPENAI_API_KEY:
        raise ValueError("OPENAI_API_KEY no configurada.")

    try:
        _client = chromadb.PersistentClient(path=CHROMA_PATH)
        openai_ef = embedding_functions.OpenAIEmbeddingFunction(
            api_key=OPENAI_API_KEY,
            model_name="text-embedding-3-small"
        )
        _collection = _client.get_collection(name=COLLECTION_NAME, embedding_function=openai_ef)
        return _collection
    except Exception as e:
        print(f"Error inicializando ChromaDB: {e}")
        return None

def search_nutrition(query: str, top_k: int = 5) -> List[Dict]:
    """
    Busca alimentos nutricionales basados en una consulta de texto libre.
    """
    collection = get_collection()
    if not collection:
        return []

    try:
        results = collection.query(
            query_texts=[query],
            n_results=top_k
        )
    except Exception as e:
        print(f"Error durante la búsqueda: {e}")
        return []

    # Procesar resultados
    final_results = []
    if results and results['documents']:
        for i in range(len(results['documents'][0])):
            meta = results['metadatas'][0][i]
            doc = results['documents'][0][i]
            dist = results['distances'][0][i] if 'distances' in results else 0
            
            final_results.append({
                "nombre": meta.get("nombre"),
                "descripcion": doc,
                "macros": {
                    "calorias": meta.get("calorias"),
                    "proteina": meta.get("proteina"),
                    "carbohidratos": meta.get("carbohidratos"),
                    "grasas": meta.get("grasas"),
                    "fibra": meta.get("fibra")
                },
                "score": dist # En Chroma, menor distancia es mejor
            })
            
    return final_results

def enrich_meal(food_name: str) -> Optional[Dict]:
    """
    Busca un alimento específico para enriquecer datos.
    Intenta búsqueda exacta primero, luego semántica.
    """
    collection = get_collection()
    if not collection:
        return None

    # 1. Búsqueda Exacta (Filtrado por metadato)
    try:
        results = collection.query(
            query_texts=[food_name],
            n_results=1,
            where={"nombre": food_name}
        )
        if results['documents'] and len(results['documents'][0]) > 0:
            meta = results['metadatas'][0][0]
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
    except Exception:
        pass # Fallback a semántica

    # 2. Búsqueda Semántica (Top 1)
    results = search_nutrition(food_name, top_k=1)
    if results:
        best_match = results[0]
        return {
            "nombre": best_match["nombre"],
            "macros": best_match["macros"],
            "match_type": "semantic"
        }
        
    return None
