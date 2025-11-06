
import pandas as pd
import re
import os
from huggingface_hub import hf_hub_download



def download_dataset():
    try:
        # Descargar el archivo parquet
        dataset_path = hf_hub_download(
            repo_id="pabloce/ecuador-recipes",
            filename="data/train-ecuador-recipes.parquet",
            repo_type="dataset"
        )
        return dataset_path
    except Exception as e:
        print(f"Error descargando dataset: {e}")
        return None


dataset_path = download_dataset()

if dataset_path:
    print(f"Dataset descargado en: {dataset_path}")
    ds = pd.read_parquet(dataset_path)
else:
    print("No se pudo descargar el dataset")
    exit()


def extract_calories(calorias_text):
    if pd.isna(calorias_text):
        return None
    numbers = re.findall(r'\d+', str(calorias_text))
    if numbers:
        return int(numbers[0])
    return None

cleaned_data = pd.DataFrame()

# Mapear columnas
cleaned_data['nombre'] = ds['nombre']
cleaned_data['ingredientes'] = ds['ingredientes']
cleaned_data['categoria'] = ds.get('categoria', '')

cleaned_data['calorias'] = ds['valor_nutricional'].apply(extract_calories)


cleaned_data['proteina'] = None
cleaned_data['carbos'] = None  
cleaned_data['grasas'] = None
cleaned_data['fibra'] = None
cleaned_data['precio'] = None


print("Primeras filas:")
print(cleaned_data[['nombre', 'calorias']].head())



cleaned_data.to_csv('Data/data/raw/ecuadorian_foods.csv', index=False, encoding='utf-8')
print("CSV guardado exitosamente!")