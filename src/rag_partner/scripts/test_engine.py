import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random
import os
import analytics_engine as engine

# --- Generación de Datos Mock con Datos Reales ---
def generate_mock_data(days=7):
    data = []
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)
    meal_types = ['Desayuno', 'Almuerzo', 'Cena', 'Snack']
    
    # Cargar datos reales
    # La ruta es relativa a este script: ../data/processed/new_ecuadorian_foods_clean.csv
    base_path = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(base_path, "..", "data", "processed", "new_ecuadorian_foods_clean.csv")
    
    try:
        food_db = pd.read_csv(csv_path)
        # Limpiar columnas numéricas por si acaso
        cols_to_numeric = ['calorias', 'proteina', 'carbohidratos', 'grasas', 'fibra']
        for col in cols_to_numeric:
            if col in food_db.columns:
                food_db[col] = pd.to_numeric(food_db[col], errors='coerce').fillna(0)
        print(f"Base de datos cargada: {len(food_db)} alimentos reales.")
    except Exception as e:
        print(f"Error cargando CSV ({e}). Usando datos dummy.")
        food_db = pd.DataFrame({
            'nombre': ['Comida Dummy'], 
            'calorias': [500], 
            'proteina': [20], 
            'carbohidratos': [50], 
            'grasas': [10], 
            'fibra': [2]
        })

    current_date = start_date
    while current_date <= end_date:
        num_meals = random.randint(3, 4)
        for _ in range(num_meals):
            m_type = random.choice(meal_types)
            
            # Seleccionar un alimento aleatorio
            food_item = food_db.sample(1).iloc[0]
            
            # Escalar porción (0.8 a 1.2 veces la porción estándar)
            scale = random.uniform(0.8, 1.2)
            
            data.append({
                'date': current_date.replace(hour=random.randint(8, 20), minute=random.randint(0, 59)),
                'type': m_type,
                'food_name': food_item['nombre'],
                'calories': float(food_item['calorias']) * scale,
                'protein': float(food_item['proteina']) * scale,
                'carbs': float(food_item['carbohidratos']) * scale,
                'fats': float(food_item['grasas']) * scale,
                'fiber': float(food_item['fibra']) * scale
            })
        current_date += timedelta(days=1)
    return pd.DataFrame(data)

def test_engine():
    print("--- Iniciando Test del Motor de Análisis (Con Datos Reales) ---")
    
    # 1. Crear datos
    df = generate_mock_data()
    print(f"Datos generados: {len(df)} registros.")
    print("Ejemplo de comidas generadas:")
    print(df[['date', 'type', 'food_name', 'calories']].head())
    
    # 2. Definir Metas
    user_goals = {
        'calories': 2000,
        'protein': 100,
        'carbs': 250,
        'fats': 70,
        'fiber': 30
    }
    
    # 3. Probar analyze_weekly
    print("\nEjecutando analyze_weekly...")
    metrics = engine.analyze_weekly(df)
    print("Promedios semanales:", metrics['weekly_averages'])
    
    # 4. Probar detect_patterns
    print("\nEjecutando detect_patterns...")
    patterns = engine.detect_patterns(df, metrics, user_goals)
    print(f"Patrones detectados: {len(patterns)}")
    for p in patterns:
        print(f" - {p['message']}")
        
    # 5. Probar compare_with_benchmarks
    print("\nEjecutando compare_with_benchmarks...")
    comparison = engine.compare_with_benchmarks(metrics['weekly_averages'], user_goals)
    print("Comparación Calórica:", comparison['calories'])
    
    # 6. Probar generate_recommendations
    print("\nEjecutando generate_recommendations...")
    recs = engine.generate_recommendations(df, metrics, user_goals)
    for r in recs:
        print(f" - {r}")
        
    print("\n--- Test Completado Exitosamente ---")

if __name__ == "__main__":
    test_engine()
