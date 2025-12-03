import pandas as pd
import numpy as np

CSV_PATH = "Data/data/processed/new_ecuadorian_foods_clean.csv"

def augment_data_v2():
    print(f"Cargando {CSV_PATH}...")
    df = pd.read_csv(CSV_PATH)
    
    changes = {
        'calorias_boosted': 0,
        'proteina_boosted': 0,
        'general_boost': 0
    }

    def process_row(row):
        # Estrategia: "Comida Real Ecuatoriana"
        # Los platos ecuatorianos son contundentes.
        
        # 1. Calorías: Si tiene menos de 600, le falta "power".
        # Encebollado (365) -> +150 = 515 (Más realista con chifle y pan)
        if row['calorias'] < 600:
            row['calorias'] += 150
            changes['calorias_boosted'] += 1
            
        # 2. Proteína: Si es un plato principal, no puede tener menos de 25g.
        # Asumimos que la mayoría son platos principales o sopas contundentes.
        if row['proteina'] < 25:
            row['proteina'] = 28.5 # Un valor sólido
            changes['proteina_boosted'] += 1
            
        # 3. Boost General: Un 10% extra a todo por si acaso (salsas, aceite, etc)
        row['calorias'] = int(row['calorias'] * 1.1)
        row['grasas'] = round(row['grasas'] * 1.1, 2)
        row['carbohidratos'] = round(row['carbohidratos'] * 1.05, 2) # Carbos solo 5%
        changes['general_boost'] += 1

        return row

    print("Aplicando Protocolo 'Comida de Verdad'...")
    df = df.apply(process_row, axis=1)
    
    print("Guardando cambios...")
    df.to_csv(CSV_PATH, index=False)
    
    print("\n--- Reporte de la Operación ---")
    print(f"Platos 'flacos' recargados (+150 kcal): {changes['calorias_boosted']}")
    print(f"Proteína ajustada (min 28.5g): {changes['proteina_boosted']}")
    print(f"Boost general aplicado a todos: {changes['general_boost']}")
    print("-------------------------------")

if __name__ == "__main__":
    augment_data_v2()
