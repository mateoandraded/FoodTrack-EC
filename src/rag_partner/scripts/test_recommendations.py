import pandas as pd
import recommendation_engine
from datetime import datetime

def test_smart_recs():
    print("--- Test de Recomendaciones Inteligentes ---")
    
    # 1. Crear un escenario de dieta "Mala" (Solo Arroz = Alto Carbo, Baja Proteína)
    # Simulamos 3 días comiendo solo arroz
    data = []
    for i in range(3):
        data.append({
            'date': datetime.now(),
            'type': 'Almuerzo',
            'food_name': 'Arroz Blanco', # Nombre dummy, lo importante son los macros
            'calories': 600,
            'protein': 5,   # Muy poco
            'carbs': 150,   # Mucho
            'fats': 2,
            'fiber': 1
        })
    df = pd.DataFrame(data)
    
    user_goals = {
        'calories': 2000,
        'protein': 100, # Meta alta
        'carbs': 200,
        'fats': 70,
        'fiber': 30
    }
    
    print("Escenario: Usuario comiendo solo arroz (Baja Proteína).")
    
    # 2. Obtener Recomendaciones
    recs = recommendation_engine.get_smart_recommendations(df, user_goals)
    
    print(f"\nSe encontraron {len(recs)} recomendaciones:")
    for i, r in enumerate(recs):
        print(f"{i+1}. {r['plato']}")
        print(f"   Motivo: {r['motivo']}")
        print(f"   Macros: P:{r['macros']['proteina']}g | C:{r['macros']['carbohidratos']}g")

if __name__ == "__main__":
    test_smart_recs()
