import pandas as pd
import random
from . import analytics_engine
from . import rag_core
import os

# Cargar Data Maestra para buscar ingredientes
# Usamos ruta relativa al script para robustez
DATA_PATH = os.path.join(os.path.dirname(__file__), '../data/processed/new_ecuadorian_foods_clean.csv')
try:
    FOOD_DB = pd.read_csv(DATA_PATH)
    # Normalizar nombres para búsqueda rápida
    if 'nombre' in FOOD_DB.columns:
        FOOD_DB['nombre_lower'] = FOOD_DB['nombre'].str.lower()
    elif 'name' in FOOD_DB.columns:
        FOOD_DB['nombre_lower'] = FOOD_DB['name'].str.lower()
except Exception as e:
    print(f"[WARNING] No se pudo cargar la base de datos de alimentos: {e}")
    FOOD_DB = pd.DataFrame()

# Palabras clave de proteínas para extraer contexto
PROTEIN_KEYWORDS = [
    'pollo', 'carne', 'res', 'cerdo', 'chancho', 
    'pescado', 'atún', 'albacora', 'camarón', 'mariscos', 
    'cangrejo', 'concha', 'calamar', 'pulpo', 'pavo',
    'lenteja', 'fréjol', 'menestra', 'queso', 'huevo'
]

def _format_results(results, reason):
    formatted = []
    seen_names = set()
    
    for r in results:
        if r['nombre'] in seen_names: continue
        seen_names.add(r['nombre'])
        
        formatted.append({
            "plato": r['nombre'],
            "motivo": reason,
            "macros": r['macros'],
            "score_relevancia": round(1 - r['score'], 2) # Invertir distancia para score
        })
    return formatted

def get_smart_recommendations(df, user_goals, meal_type=None):
    """
    Genera 5 recomendaciones basadas en:
    1. Déficit/Exceso de Macros y Calorías (Analytics)
    2. Preferencias de Ingredientes (Historial reciente)
    """
    # 1. Analizar Estado Actual
    metrics = analytics_engine.analyze_weekly(df)
    patterns = analytics_engine.detect_patterns(df, metrics, user_goals)
    
    # 2. Generar Estrategia de Búsqueda Dinámica (Context-Aware)
    
    # A. Analizar Contexto de Gustos (Extracción de Ingredientes Clave)
    recent_meals = []
    if 'name' in df.columns:
        recent_meals = df['name'].unique().tolist()
    elif 'nombre' in df.columns:
        recent_meals = df['nombre'].unique().tolist()
    
    context_keywords = set()
    
    if not FOOD_DB.empty and recent_meals:
        for meal in recent_meals:
            # Buscar el plato en la DB
            match = FOOD_DB[FOOD_DB['nombre_lower'] == str(meal).lower()]
            if not match.empty:
                # Obtener columna de ingredientes (puede llamarse 'ingredientes' o 'contenido')
                ingredientes_col = 'ingredientes' if 'ingredientes' in match.columns else 'contenido'
                if ingredientes_col in match.columns:
                    ingredientes_text = str(match.iloc[0][ingredientes_col]).lower()
                    # Extraer palabras clave de proteína presentes en los ingredientes
                    for keyword in PROTEIN_KEYWORDS:
                        if keyword in ingredientes_text:
                            context_keywords.add(keyword)
    
    # Convertir a string (ej: "camarón, albacora")
    context_str = ""
    if context_keywords:
        context_str = ", ".join(list(context_keywords)[:3]) # Top 3 ingredientes

    # B. Construir Objetivo Nutricional Combinado
    goals = []
    
    pattern_types = {p['type'] for p in patterns}
    
    if 'low_protein' in pattern_types:
        goals.append("alto en proteína")
    if 'low_fiber' in pattern_types:
        goals.append("rico en fibra")
    if 'high_carbs' in pattern_types:
        goals.append("bajo en carbohidratos")
    if 'high_fat' in pattern_types:
        goals.append("bajo en grasa")
    if 'calorie_deficit' in pattern_types:
        goals.append("muy energético y contundente")
    if 'calorie_surplus' in pattern_types:
        goals.append("ligero y bajo en calorías")

    # Si no hay problemas, mantener balance
    if not goals:
        nutritional_goal = "nutritivo y balanceado"
        reason = "Mantener Balance"
    else:
        nutritional_goal = " y ".join(goals)
        reason = f"Corregir: {', '.join(goals)}"

    # C. Construir Query Final para RAG
    # Ej: "Plato ecuatoriano alto en proteína y bajo en grasa camarón, albacora"
    # La IA entenderá que buscamos platos con esas características Y esos ingredientes.
    final_query = f"Plato ecuatoriano {nutritional_goal} {context_str}"
    
    print(f"[INFO] Generando recomendación dinámica: '{final_query}'")
    
    # 3. Ejecutar Búsqueda
    # Pedimos más resultados (top_k=15) para tener margen de filtrado
    raw_results = rag_core.search_nutrition(final_query, top_k=15)
    
    # 4. Filtrar Duplicados (No recomendar lo que ya comió)
    # Normalizamos nombres de comidas recientes para comparación
    recent_meals_lower = {str(m).lower() for m in recent_meals}
    
    filtered_results = []
    for res in raw_results:
        if res['nombre'].lower() not in recent_meals_lower:
            filtered_results.append(res)
            
    # Si filtramos todo (muy raro), usamos los raw aunque sean repetidos
    if not filtered_results:
        filtered_results = raw_results

    # 5. Formatear (Top 5)
    final_recs = _format_results(filtered_results[:5], reason)
    
    return final_recs
