"""
Servicio para integrar módulos de IA con Django
"""
import os
import sys
from pathlib import Path
from typing import Dict, Any, Optional
from django.conf import settings

# Agregar la raíz del proyecto al PYTHONPATH
BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))

# Importar módulos de IA
from src.pipeline.api import process_image_bytes_json, process_image_json
from Data.scripts import rag_core, analytics_engine, recommendation_engine
from accounts.utils import get_user_goals


class DishDetectionService:
    """Servicio para detectar platos usando YOLO/VGG/RAG"""

    @staticmethod
    def detect_from_bytes(image_bytes: bytes, with_rag: bool = True) -> Dict[str, Any]:
        """
        Detecta platos desde bytes de imagen (upload de usuario)

        Returns:
            {
                "mode": "yolo+vgg",
                "yolo": {...},
                "rag": {
                    "name": "Encebollado",
                    "macros": {
                        "calorias": 365,
                        "proteina": 23.5,
                        "carbohidratos": 32.1,
                        "grasas": 14.2,
                        "fibra": 2.1
                    },
                    "analysis": "..."
                }
            }
        """
        try:
            result = process_image_bytes_json(image_bytes, with_rag=with_rag)
            return result
        except Exception as e:
            return {
                "error": str(e),
                "mode": "error"
            }

    @staticmethod
    def detect_from_path(image_path: str, with_rag: bool = True) -> Dict[str, Any]:
        """Detecta platos desde ruta de archivo"""
        try:
            result = process_image_json(image_path, with_rag=with_rag)
            return result
        except Exception as e:
            return {
                "error": str(e),
                "mode": "error"
            }


class NutritionSearchService:
    """Servicio para búsqueda de alimentos con RAG"""

    @staticmethod
    def search(query: str, top_k: int = 5) -> list:
        """
        Busca alimentos por texto libre

        Returns:
            [
                {
                    "nombre": "Encebollado",
                    "descripcion": "...",
                    "macros": {...},
                    "score": 0.12
                }
            ]
        """
        try:
            return rag_core.search_nutrition(query, top_k=top_k)
        except Exception as e:
            print(f"Error en búsqueda RAG: {e}")
            return []

    @staticmethod
    def enrich_meal(food_name: str) -> Optional[Dict]:
        """
        Obtiene información nutricional completa de un alimento
        """
        try:
            return rag_core.enrich_meal(food_name)
        except Exception as e:
            print(f"Error enriqueciendo comida: {e}")
            return None


class AnalyticsService:
    """Servicio para análisis de progreso del usuario"""

    @staticmethod
    def analyze_user_week(meals_queryset, user):
        """
        Analiza el progreso semanal del usuario

        Args:
            meals_queryset: QuerySet de Meal del usuario
            user: El objeto usuario para obtener sus metas

        Returns:
            {
                "daily_breakdown": [...],
                "weekly_averages": {...},
                "patterns": [...],
                "recommendations": [...]
            }
        """
        import pandas as pd
        from django.utils import timezone
        from datetime import timedelta

        # Convertir QuerySet a DataFrame
        week_ago = timezone.now() - timedelta(days=7)
        meals = meals_queryset.filter(eaten_at__gte=week_ago)

        data = []
        for meal in meals:
            data.append({
                'date': meal.eaten_at,
                'day': meal.eaten_at.date(),
                'type': meal.get_meal_type_display(),
                'name': meal.description or 'Sin nombre',
                'calories': meal.estimated_calories or 0,
                'protein': meal.estimated_protein or 0,
                'carbs': meal.estimated_carbs or 0,
                'fats': meal.estimated_fats or 0,
                'fiber': meal.estimated_fiber or 0
            })

        if not data:
            return {
                "message": "No hay datos suficientes para analizar",
                "daily_breakdown": [],
                "weekly_averages": {},
                "patterns": []
            }

        df = pd.DataFrame(data)

        # Análisis semanal
        metrics = analytics_engine.analyze_weekly(df)

        # Detectar patrones (requiere user_goals)
        user_goals = get_user_goals(user)
        patterns = analytics_engine.detect_patterns(df, metrics, user_goals)

        # Generar recomendaciones
        recs = analytics_engine.generate_recommendations(df, metrics, user_goals)

        return {
            "daily_breakdown": metrics['daily_breakdown'],
            "weekly_averages": metrics['weekly_averages'],
            "total_calories_week": metrics['total_calories_week'],
            "patterns": patterns,
            "recommendations": recs
        }


class RecommendationService:
    """Servicio para generar recomendaciones inteligentes"""

    @staticmethod
    def get_recommendations(meals_queryset, user_goals: dict = None):
        """
        Genera recomendaciones basadas en el historial del usuario

        Returns:
            [
                {
                    "plato": "Corviche de Pescado",
                    "motivo": "Corregir: bajo en proteína",
                    "macros": {...},
                    "score_relevancia": 0.92
                }
            ]
        """
        import pandas as pd
        from django.utils import timezone
        from datetime import timedelta

        week_ago = timezone.now() - timedelta(days=7)
        meals = meals_queryset.filter(eaten_at__gte=week_ago)

        data = []
        for meal in meals:
            # Obtener el nombre del plato detectado
            detected_name = "Sin nombre"
            if meal.detected_foods:
                if isinstance(meal.detected_foods, dict) and 'rag' in meal.detected_foods:
                    detected_name = meal.detected_foods['rag'].get('name', 'Sin nombre')
                elif isinstance(meal.detected_foods, dict) and 'yolo' in meal.detected_foods:
                    labels = meal.detected_foods['yolo'].get('labels', [])
                    if labels:
                        detected_name = labels[0]

            data.append({
                'name': detected_name,
                'calories': meal.estimated_calories or 0,
                'protein': meal.estimated_protein or 0,
                'carbs': meal.estimated_carbs or 0,
                'fats': meal.estimated_fats or 0,
                'fiber': meal.estimated_fiber or 0
            })

        if not data:
            return []

        df = pd.DataFrame(data)

        if user_goals is None:
            # Fallback en caso de que no se pasen las metas
            user_goals = get_user_goals(None) # O manejarlo de otra forma, asumimos que views.py siempre lo pasa
            if not user_goals:
                user_goals = {
                    'calories': 2000,
                    'protein': 75,
                    'carbs': 250,
                    'fats': 70,
                    'fiber': 25
                }

        try:
            recommendations = recommendation_engine.get_smart_recommendations(
                df, user_goals, meal_type=None
            )
            return recommendations
        except Exception as e:
            print(f"Error generando recomendaciones: {e}")
            return []
