import os
import shutil
import pandas as pd
import chromadb
from openai import OpenAI
from dotenv import load_dotenv

# Configuración
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(BASE_DIR, "..", ".."))

# Cargar variables de entorno desde la raíz del proyecto
load_dotenv(os.path.join(PROJECT_ROOT, ".env"))
CSV_PATH = os.path.join(BASE_DIR, "..", "data", "processed", "new_ecuadorian_foods_clean.csv")
CHROMA_PATH = os.path.join(BASE_DIR, "chroma_db")
COLLECTION_NAME = "nutrition_db"
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Función personalizada de embedding compatible con OpenAI 1.0+
class CustomOpenAIEmbeddingFunction:
    def __init__(self, api_key: str, model_name: str = "text-embedding-3-small"):
        self.client = OpenAI(api_key=api_key)
        self.model_name = model_name

    def __call__(self, input: list[str]) -> list[list[float]]:
        response = self.client.embeddings.create(
            input=input,
            model=self.model_name
        )
        return [item.embedding for item in response.data]

def build_db():
    print("--- Iniciando Construcción de Base de Datos Vectorial (RAG) ---")
    
    # 1. Limpieza: Borrar DB anterior si existe
    if os.path.exists(CHROMA_PATH):
        print(f"Eliminando base de datos antigua en: {CHROMA_PATH}")
        try:
            shutil.rmtree(CHROMA_PATH)
            print("Base de datos antigua eliminada.")
        except Exception as e:
            print(f"Error eliminando carpeta: {e}")
            return

    # 2. Cargar Datos
    if not os.path.exists(CSV_PATH):
        print(f"Error: No se encuentra el archivo CSV en {CSV_PATH}")
        return
    
    print("Cargando CSV...")
    df = pd.read_csv(CSV_PATH)
    # Limpieza básica de columnas numéricas
    cols_to_numeric = ['calorias', 'proteina', 'carbohidratos', 'grasas', 'fibra']
    for col in cols_to_numeric:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)
            
    print(f"Datos cargados: {len(df)} registros.")

    # 3. Inicializar ChromaDB
    if not OPENAI_API_KEY:
        print("Error: OPENAI_API_KEY no encontrada en variables de entorno.")
        return

    print("Inicializando cliente ChromaDB...")
    client = chromadb.PersistentClient(path=CHROMA_PATH)
    openai_ef = CustomOpenAIEmbeddingFunction(
        api_key=OPENAI_API_KEY,
        model_name="text-embedding-3-small" # Modelo eficiente y barato
    )

    collection = client.create_collection(name=COLLECTION_NAME, embedding_function=openai_ef)

    # 4. Preparar Documentos para Indexar
    documents = []
    metadatas = []
    ids = []

    print("Generando embeddings e indexando...")
    for idx, row in df.iterrows():
        # Crear un texto descriptivo rico para el embedding
        # Incluimos nombre, tipo, y contenido (ingredientes) para mejor búsqueda semántica
        content_text = (
            f"Nombre: {row['nombre']}. "
            f"Tipo: {row.get('Tipo_Plato', 'General')}. "
            f"Proteína Principal: {row.get('Tipo_Proteina', 'Varios')}. "
            f"Ingredientes y descripción: {row.get('contenido', '')}"
        )
        
        # Metadatos para filtrado y recuperación rápida
        meta = {
            "nombre": row['nombre'],
            "Tipo_Plato": row.get('Tipo_Plato', 'General'),
            "Tipo_Proteina": row.get('Tipo_Proteina', 'Varios'),
            "calorias": float(row['calorias']),
            "proteina": float(row['proteina']),
            "carbohidratos": float(row['carbohidratos']),
            "grasas": float(row['grasas']),
            "fibra": float(row['fibra']),
            "contenido_original": str(row.get('contenido', ''))
        }
        
        documents.append(content_text)
        metadatas.append(meta)
        ids.append(f"food_{idx}")

    # 5. Insertar en Chroma (en lotes para no saturar)
    batch_size = 50
    total_batches = (len(documents) + batch_size - 1) // batch_size
    
    for i in range(0, len(documents), batch_size):
        batch_docs = documents[i:i+batch_size]
        batch_metas = metadatas[i:i+batch_size]
        batch_ids = ids[i:i+batch_size]
        
        collection.add(
            documents=batch_docs,
            metadatas=batch_metas,
            ids=batch_ids
        )
        print(f"Lote {i//batch_size + 1}/{total_batches} procesado.")

    print(f"--- Construcción Finalizada. {len(documents)} items indexados en {CHROMA_PATH} ---")

if __name__ == "__main__":
    build_db()
