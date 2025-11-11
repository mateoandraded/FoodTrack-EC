import pandas as pd
import json
import re
from pathlib import Path

# --- CONFIG ---
INPUT_CSV = Path("../data/processed/ecuadorian_foods.csv")
OUTPUT_CSV = Path("../data/processed/new_ecuadorian_foods_clean.csv")

def limpiar_texto_ingrediente(texto):
    """Limpia un solo ingrediente eliminando números, medidas y frases irrelevantes."""
    texto = texto.lower()

    # 1. Quitar cantidades y números
    texto = re.sub(r"\b\d+(\.\d+)?\b", "", texto)

    # 2. Quitar unidades comunes
    unidades = [
        "gramos", "gramo", "kg", "kilo", "litro", "litros", "ml", "mililitros", 
        "taza", "tazas", "cucharada", "cucharadas", "cucharadita", "cucharaditas",
        "libra", "libras", "onza", "onzas", "ramos", "ramas", "dientes", "porciones"
    ]
    texto = re.sub(r"\b(" + "|".join(unidades) + r")\b", "", texto)

    # 3. Quitar expresiones de preparación
    texto = re.sub(
        r"\b(picado|picadas|picados|picada|cocido|cocida|cocidas|cocidos|de|½|"
        r"entero|enteras|enteros|acompañar|decorar|"
        r"para|al gusto|opcional|aproximadamente|aprox|o|reservado|disueltas?|fría|frio)\b", 
        "", texto
    )

    # 4. Quitar signos y espacios extra
    texto = re.sub(r"[^\w\sáéíóúñ]", " ", texto)
    texto = re.sub(r"\s+", " ", texto).strip()

    return texto

def limpiar_lista_ingredientes(lista_raw):
    """Limpia la lista de ingredientes y deja solo nombres relevantes."""
    if isinstance(lista_raw, str):
        try:
            lista = json.loads(lista_raw)
        except Exception:
            lista = [lista_raw]
    else:
        lista = lista_raw

    ingredientes_limpios = [limpiar_texto_ingrediente(i) for i in lista]
    ingredientes_limpios = list({i for i in ingredientes_limpios if len(i) > 2})
    return ingredientes_limpios

def ingredientes_a_texto(ingredientes):
    """Convierte una lista de ingredientes en un texto tipo 'plato con yuca, pescado y cebolla'."""
    if not ingredientes:
        return ""
    if len(ingredientes) == 1:
        return f"plato con {ingredientes[0]}"
    return f"plato con {', '.join(ingredientes[:-1])} y {ingredientes[-1]}"

# --- MAIN ---
if __name__ == "__main__":
    print(f"Cargando {INPUT_CSV} ...")
    df = pd.read_csv(INPUT_CSV)

    print("Limpiando ingredientes...")
    df["ingredientes_limpios"] = df["ingredientes"].apply(limpiar_lista_ingredientes)
    df["contenido"] = df["ingredientes_limpios"].apply(ingredientes_a_texto)

    # Eliminar columnas que no quieres
    columnas_a_eliminar = ["ingredientes", "ingredientes_limpios"]
    df = df.drop(columns=[c for c in columnas_a_eliminar if c in df.columns])

    # Guardar CSV limpio
    Path(OUTPUT_CSV.parent).mkdir(parents=True, exist_ok=True)
    df.to_csv(OUTPUT_CSV, index=False)
    print(f"✅ CSV limpio guardado en: {OUTPUT_CSV}")
