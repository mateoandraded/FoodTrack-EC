import pandas as pd
import json
import os
from datetime import date
import analytics_engine
import rag_core
import recommendation_engine

def get_user_goals():
    print("\n--- Configuración de Metas ---")
    print("Ingresa tus metas diarias (presiona Enter para usar valores por defecto):")
    
    try:
        cals = input("Calorías (defecto 2000): ")
        prot = input("Proteína (g) (defecto 75): ")
        carbs = input("Carbohidratos (g) (defecto 250): ")
        fats = input("Grasas (g) (defecto 70): ")
        fiber = input("Fibra (g) (defecto 25): ")
        
        return {
            'calories': float(cals) if cals else 2000,
            'protein': float(prot) if prot else 75,
            'carbs': float(carbs) if carbs else 250,
            'fats': float(fats) if fats else 70,
            'fiber': float(fiber) if fiber else 25
        }
    except ValueError:
        print("⚠️ Valor inválido. Usando valores por defecto.")
        return {'calories': 2000, 'protein': 75, 'carbs': 250, 'fats': 70, 'fiber': 25}

def get_meal_data(meal_type):
    while True:
        meal_name = input(f"\nIngresa el nombre de tu {meal_type}: ")
        if not meal_name:
            print("Por favor ingresa un nombre.")
            continue
            
        print(f"🔍 Buscando información nutricional para '{meal_name}'...")
        # Usamos enrich_meal para buscar en la DB
        result = rag_core.enrich_meal(meal_name)
        
        if result:
            print(f"✅ Encontrado: {result['nombre']}")
            print(f"   Calorías: {result['macros']['calorias']}")
            return {
                'date': date.today(),
                'day': date.today(),
                'type': meal_type,
                'name': result['nombre'],
                'calories': float(result['macros']['calorias']),
                'protein': float(result['macros']['proteina']),
                'carbs': float(result['macros']['carbohidratos']),
                'fats': float(result['macros']['grasas']),
                'fiber': float(result['macros']['fibra'])
            }
        else:
            print("❌ No se encontró el plato exacto o similar. Intenta ser más específico.")
            retry = input("¿Quieres intentar otro nombre? (s/n): ")
            if retry.lower() != 's':
                return None

def main():
    print("=== TEST DE INTEGRACIÓN INTERACTIVO ===")
    
    # 1. Obtener Metas
    user_goals = get_user_goals()
    print(f"Metas configuradas: {user_goals}")
    
    # 2. Registrar Comidas
    daily_record = []
    
    print("\n--- Registro de Comidas ---")
    breakfast = get_meal_data("Desayuno")
    if breakfast: daily_record.append(breakfast)
    
    lunch = get_meal_data("Almuerzo")
    if lunch: daily_record.append(lunch)
    
    if not daily_record:
        print("\n❌ No se registraron comidas. Terminando test.")
        return

    # Crear DataFrame
    df_user = pd.DataFrame(daily_record)
    # Asegurar tipo fecha para analytics
    df_user['date'] = pd.to_datetime(df_user['date'])
    
    # 3. Test Analytics
    print("\n--- 📊 Resultados del Motor de Análisis ---")
    metrics = analytics_engine.analyze_weekly(df_user)
    print(">> Resumen Diario (JSON):")
    print(json.dumps(metrics['daily_breakdown'], indent=2))
    
    patterns = analytics_engine.detect_patterns(df_user, metrics, user_goals)
    if patterns:
        print("\n⚠️ Patrones Detectados:")
        print(json.dumps(patterns, indent=2))
    else:
        print("\n✅ No se detectaron patrones negativos.")

    # 4. Test Recomendaciones
    print("\n--- 💡 Recomendaciones Inteligentes (Cena) ---")
    recs = recommendation_engine.get_smart_recommendations(df_user, user_goals)
    print(json.dumps(recs, indent=2))

if __name__ == "__main__":
    main()
