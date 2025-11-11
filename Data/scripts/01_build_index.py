# scripts/01_build_index.py
import os
import json
import time
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv
import chromadb
from chromadb.utils import embedding_functions

load_dotenv()

# CONFIG
DATA_CSV = Path(os.getenv("DATA_CSV_PATH", "../data/processed/new_ecuadorian_foods_clean.csv"))
CHROMA_PATH = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")
EMBED_MODEL = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small")
COLLECTION_NAME = "nutrition_db"
BATCH = 128

def load_dataframe(path: Path) -> pd.DataFrame:
    if not path.exists():
        raise FileNotFoundError(f"CSV not found: {path}")
    df = pd.read_csv(path)
    required = ["nombre","calorias","proteina","carbohidratos","grasas","fibra","Tipo_Plato","Tipo_Proteina","contenido"]
    for c in required:
        if c not in df.columns:
            raise ValueError(f"Falta columna requerida en CSV: {c}")
    return df

def build_collection(df: pd.DataFrame):
    print("Conectando a Chroma (persistente)...")
    chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)

    # Si existe, eliminar para reconstruir
    existing = [c.name for c in chroma_client.list_collections()]
    if COLLECTION_NAME in existing:
        print(f"Eliminando colección existente: {COLLECTION_NAME}")
        chroma_client.delete_collection(COLLECTION_NAME)

    print("Inicializando embedding function de OpenAI...")
    openai_ef = embedding_functions.OpenAIEmbeddingFunction(
        api_key=os.getenv("OPENAI_API_KEY"),
        model_name=EMBED_MODEL
    )
    print("Creando colección:", COLLECTION_NAME)
    collection = chroma_client.create_collection(name=COLLECTION_NAME, embedding_function=openai_ef)

    # Preparar documentos y metadatas
    docs = []
    metas = []
    ids = []

    print("Construyendo documentos para indexar...")
    for i, row in df.reset_index(drop=True).iterrows():
        doc_text = str(row["contenido"])
        meta = {
            "nombre": row["nombre"],
            "calorias": float(row["calorias"]) if not pd.isna(row["calorias"]) else None,
            "proteina": float(row["proteina"]) if not pd.isna(row["proteina"]) else None,
            "carbohidratos": float(row["carbohidratos"]) if not pd.isna(row["carbohidratos"]) else None,
            "grasas": float(row["grasas"]) if not pd.isna(row["grasas"]) else None,
            "fibra": float(row["fibra"]) if not pd.isna(row["fibra"]) else None,
            "Tipo_Plato": row.get("Tipo_Plato", ""),
            "Tipo_Proteina": row.get("Tipo_Proteina", ""),
        }
        docs.append(doc_text)
        metas.append(meta)
        ids.append(str(i))

        # Upsert en batches para no explotar memoria
        if len(docs) >= BATCH:
            collection.upsert(documents=docs, metadatas=metas, ids=ids)
            docs, metas, ids = [], [], []

    # ultimo lote
    if docs:
        collection.upsert(documents=docs, metadatas=metas, ids=ids)

    print("Indexación completada. Total docs indexados (approx):", collection.count())
    return collection

if __name__ == "__main__":
    t0 = time.time()
    df = load_dataframe(DATA_CSV)
    build_collection(df)
    print(f"Tiempo total: {time.time()-t0:.2f}s")
