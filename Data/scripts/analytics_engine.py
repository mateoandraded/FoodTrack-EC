import pandas as pd
import numpy as np
from datetime import datetime

def analyze_weekly(df):
    """
    Calcula estadísticas diarias y promedios semanales.
    """
    # Asegurar que 'day' existe
    if 'day' not in df.columns and 'date' in df.columns:
        df['day'] = df['date'].dt.date

    daily_stats = df.groupby('day').agg({
        'calories': 'sum',
        'protein': 'sum',
        'carbs': 'sum',
        'fats': 'sum',
        'fiber': 'sum',
        'type': 'count'
    }).reset_index()
    
    # Convert date objects to string for JSON serialization
    daily_stats['day'] = daily_stats['day'].astype(str)
    
    averages = daily_stats.mean(numeric_only=True)
    
    return {
        'daily_breakdown': daily_stats.to_dict('records'),
        'weekly_averages': averages.to_dict(),
        'total_calories_week': float(daily_stats['calories'].sum())
    }

def detect_patterns(df, weekly_metrics, user_goals=None):
    """
    Detecta patrones anómalos en la dieta basados en las metas del usuario.
    """
    if user_goals is None:
        user_goals = {
            'calories': 2000,
            'protein': 75,
            'carbs': 250,
            'fats': 70,
            'fiber': 25
        }
    
    patterns = []
    
    for day_stat in weekly_metrics['daily_breakdown']:
        date_str = str(day_stat['day'])
        total_cals = day_stat['calories']
        if total_cals == 0: continue

        # 0. Balance Calórico (Déficit o Superávit)
        cal_goal = user_goals.get('calories', 2000)
        
        # Déficit Riesgoso (< 80%)
        if total_cals < cal_goal * 0.8:
            patterns.append({
                'type': 'calorie_deficit',
                'date': date_str,
                'message': f"Consumo calórico muy bajo ({total_cals:.0f} kcal). Meta: {cal_goal}",
                'severity': 'high'
            })
        # Superávit Excesivo (> 115%)
        elif total_cals > cal_goal * 1.15:
            patterns.append({
                'type': 'calorie_surplus',
                'date': date_str,
                'message': f"Exceso calórico significativo ({total_cals:.0f} kcal). Meta: {cal_goal}",
                'severity': 'medium'
            })

        # 1. Bajo en Proteína (< 15% de calorías totales)
        prot_cals = day_stat['protein'] * 4
        prot_pct = (prot_cals / total_cals) * 100
        if prot_pct < 15:
            patterns.append({
                'type': 'low_protein',
                'date': date_str,
                'message': f"Día bajo en proteína ({prot_pct:.1f}%).",
                'severity': 'medium'
            })

        # 2. Exceso de Carbohidratos (> Meta + 20%)
        carb_goal = user_goals.get('carbs', 250)
        if day_stat['carbs'] > carb_goal * 1.2:
             patterns.append({
                'type': 'high_carbs',
                'date': date_str,
                'message': f"Consumo muy alto de carbohidratos ({day_stat['carbs']:.0f}g). Meta: {carb_goal}g",
                'severity': 'high'
            })
            
        # 3. Déficit de Fibra (< Meta)
        fiber_goal = user_goals.get('fiber', 25)
        if day_stat['fiber'] < fiber_goal:
             patterns.append({
                'type': 'low_fiber',
                'date': date_str,
                'message': f"Bajo consumo de fibra ({day_stat['fiber']:.1f}g). Ideal > {fiber_goal}g.",
                'severity': 'medium'
            })
            
        # 4. Dieta Alta en Grasas (> 35% de calorías totales)
        fat_cals = day_stat['fats'] * 9
        fat_pct = (fat_cals / total_cals) * 100
        if fat_pct > 35:
             patterns.append({
                'type': 'high_fat',
                'date': date_str,
                'message': f"Dieta alta en grasas ({fat_pct:.1f}%).",
                'severity': 'medium'
            })

    # 5. Horarios Irregulares
    # Requiere que el DF tenga columna 'type' y 'date' (datetime)
    if 'type' in df.columns and 'date' in df.columns:
        lunch_times = df[df['type'] == 'Almuerzo']['date'].dt.hour
        if len(lunch_times) > 2:
            std_dev = np.std(lunch_times)
            if std_dev > 2:
                patterns.append({
                    'type': 'irregular_schedule',
                    'date': 'Semanal',
                    'message': "Horarios de almuerzo muy variables.",
                    'severity': 'low'
                })

    return patterns

def compare_with_benchmarks(user_avgs, user_goals=None):
    """
    Compara los promedios del usuario con sus metas.
    """
    if user_goals is None:
        user_goals = {
            'calories': 2000,
            'protein': 75,
            'carbs': 250,
            'fats': 70,
            'fiber': 25
        }
    
    comparison = {}
    for key, bench_val in user_goals.items():
        user_val = user_avgs.get(key, 0)
        diff = user_val - bench_val
        pct_diff = (diff / bench_val) * 100 if bench_val > 0 else 0
        
        status = "Normal"
        if pct_diff > 15: status = "Alto"
        elif pct_diff < -15: status = "Bajo"
        
        comparison[key] = {
            'user': round(user_val, 1),
            'benchmark': bench_val,
            'status': status,
            'difference_pct': round(pct_diff, 1)
        }
        
    return comparison

def generate_recommendations(df, weekly_metrics, user_goals):
    """
    Genera recomendaciones textuales basadas en el análisis.
    """
    recs = []
    avgs = weekly_metrics['weekly_averages']
    
    # Estabilidad
    daily_cals = [d['calories'] for d in weekly_metrics['daily_breakdown']]
    if daily_cals:
        cal_std = np.std(daily_cals)
        # Evitar división por cero
        mean_cals = avgs.get('calories', 1)
        if mean_cals == 0: mean_cals = 1
        
        stability_score = 100 - (cal_std / mean_cals * 100)
        # Clampear entre 0 y 100
        stability_score = max(0, min(100, stability_score))
        
        recs.append(f"Puntaje de Estabilidad: {stability_score:.1f}/100")
        if stability_score < 70:
            recs.append("Trata de mantener un consumo calórico más constante entre días.")
    
    # Distribución de Comidas
    if 'type' in df.columns:
        meal_counts = df['type'].value_counts()
        if 'Snack' in meal_counts and 'Almuerzo' in meal_counts:
            if meal_counts['Snack'] > meal_counts['Almuerzo']:
                recs.append("Estás dependiendo mucho de los snacks. Intenta comidas más completas.")
        
    # Densidad Nutricional
    if avgs.get('fiber', 0) < user_goals.get('fiber', 25):
        recs.append("Aumenta el consumo de vegetales y granos enteros para llegar a la meta de fibra.")
        
    return recs
