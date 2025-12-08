"""
Servicio para integración con OpenAI
Genera recomendaciones, consejos y reportes personalizados
"""
import os
import json
from typing import Dict, List, Any, Optional
from openai import OpenAI
from django.conf import settings

# Inicializar cliente OpenAI (obtener API key desde Django settings)
api_key = getattr(settings, 'OPENAI_API_KEY', None) or os.getenv('OPENAI_API_KEY')
client = OpenAI(api_key=api_key) if api_key else None


def _check_client():
    """Verifica si el cliente OpenAI está disponible"""
    if client is None:
        raise ValueError(
            "OpenAI API key no configurada. "
            "Agregue OPENAI_API_KEY a su archivo .env en la raíz del proyecto."
        )


class OpenAIRecommendationService:
    """Servicio para generar recomendaciones personalizadas con GPT"""

    @staticmethod
    def generate_daily_meal_plan(user_stats: Dict, user_goals: Dict) -> List[Dict]:
        """
        Genera un plan de comidas personalizado para el día basado en:
        - Las calorías consumidas hasta ahora
        - Los objetivos nutricionales del usuario
        - Las preferencias alimenticias

        Args:
            user_stats: {
                'consumed_calories': int,
                'consumed_protein': float,
                'consumed_carbs': float,
                'consumed_fats': float,
                'meals_eaten_today': List[str]
            }
            user_goals: {
                'daily_calories': int,
                'daily_protein': float,
                'daily_carbs': float,
                'daily_fats': float
            }

        Returns:
            Lista de comidas sugeridas con formato:
            [
                {
                    'time': 'Desayuno (7:00 AM)',
                    'meal': 'Avena con frutas y frutos secos',
                    'calories': 350,
                    'reason': 'Alto en fibra y proteína para comenzar el día'
                },
                ...
            ]
        """
        remaining_calories = user_goals['daily_calories'] - user_stats['consumed_calories']
        remaining_protein = user_goals['daily_protein'] - user_stats['consumed_protein']
        remaining_carbs = user_goals['daily_carbs'] - user_stats['consumed_carbs']
        remaining_fats = user_goals['daily_fats'] - user_stats['consumed_fats']

        meals_eaten = user_stats.get('meals_eaten_today', [])

        prompt = f"""Eres un nutricionista experto especializado en comida ecuatoriana.

El usuario ha consumido hoy:
- Calorías: {user_stats['consumed_calories']} kcal
- Proteínas: {user_stats['consumed_protein']}g
- Carbohidratos: {user_stats['consumed_carbs']}g
- Grasas: {user_stats['consumed_fats']}g

Comidas ya consumidas: {', '.join(meals_eaten) if meals_eaten else 'Ninguna'}

Sus objetivos diarios son:
- Calorías: {user_goals['daily_calories']} kcal
- Proteínas: {user_goals['daily_protein']}g
- Carbohidratos: {user_goals['daily_carbs']}g
- Grasas: {user_goals['daily_fats']}g

Le quedan por consumir:
- Calorías: {remaining_calories} kcal
- Proteínas: {remaining_protein}g
- Carbohidratos: {remaining_carbs}g
- Grasas: {remaining_fats}g

Genera un plan de 5 comidas para completar su día (desayuno, media mañana, almuerzo, merienda, cena).
Si ya comió alguna comida, ajusta el plan para las comidas restantes.
Prefiere platos ecuatorianos o latinoamericanos cuando sea apropiado.

IMPORTANTE: Responde SOLO con un JSON válido, sin texto adicional. Formato:
[
  {{
    "time": "Desayuno (7:00 AM)",
    "meal": "Nombre del plato",
    "calories": 350,
    "reason": "Por qué se recomienda este plato"
  }},
  ...
]
"""

        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "Eres un nutricionista experto. Respondes SOLO con JSON válido, sin texto adicional."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=1000
            )

            content = response.choices[0].message.content.strip()
            # Limpiar posibles markdown
            if content.startswith('```json'):
                content = content[7:]
            if content.startswith('```'):
                content = content[3:]
            if content.endswith('```'):
                content = content[:-3]
            content = content.strip()

            meal_plan = json.loads(content)
            return meal_plan

        except Exception as e:
            print(f"Error generando plan de comidas: {e}")
            # Retornar plan por defecto en caso de error
            return [
                {
                    "time": "Desayuno (7:00 AM)",
                    "meal": "Avena con frutas y frutos secos",
                    "calories": 350,
                    "reason": "Comida balanceada para comenzar el día"
                },
                {
                    "time": "Media Mañana (10:00 AM)",
                    "meal": "Yogurt griego con miel",
                    "calories": 150,
                    "reason": "Snack ligero rico en proteína"
                },
                {
                    "time": "Almuerzo (1:00 PM)",
                    "meal": "Pollo a la plancha con ensalada y arroz integral",
                    "calories": 550,
                    "reason": "Comida principal balanceada"
                },
                {
                    "time": "Merienda (4:00 PM)",
                    "meal": "Frutas frescas y almendras",
                    "calories": 200,
                    "reason": "Snack saludable con grasas buenas"
                },
                {
                    "time": "Cena (7:00 PM)",
                    "meal": "Pescado al horno con vegetales",
                    "calories": 450,
                    "reason": "Cena ligera rica en omega-3"
                }
            ]

    @staticmethod
    def generate_nutrition_tips(user_stats: Dict, user_history: List[Dict]) -> List[str]:
        """
        Genera consejos de nutrición personalizados basados en el historial del usuario

        Args:
            user_stats: Estadísticas actuales del usuario
            user_history: Lista de comidas recientes del usuario

        Returns:
            Lista de 5 consejos personalizados
        """
        prompt = f"""Eres un nutricionista experto.

Basándote en el consumo del usuario:
- Calorías consumidas hoy: {user_stats.get('consumed_calories', 0)} kcal
- Proteínas: {user_stats.get('consumed_protein', 0)}g
- Carbohidratos: {user_stats.get('consumed_carbs', 0)}g
- Grasas: {user_stats.get('consumed_fats', 0)}g

Comidas recientes: {json.dumps(user_history[:5], ensure_ascii=False)}

Genera 5 consejos específicos y personalizados de nutrición para este usuario.
Los consejos deben ser prácticos, motivadores y específicos a sus patrones de alimentación.

IMPORTANTE: Responde SOLO con un array JSON de strings, sin texto adicional. Formato:
[
  "Consejo 1 aquí",
  "Consejo 2 aquí",
  "Consejo 3 aquí",
  "Consejo 4 aquí",
  "Consejo 5 aquí"
]
"""

        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "Eres un nutricionista experto. Respondes SOLO con JSON válido, sin texto adicional."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.8,
                max_tokens=500
            )

            content = response.choices[0].message.content.strip()
            # Limpiar posibles markdown
            if content.startswith('```json'):
                content = content[7:]
            if content.startswith('```'):
                content = content[3:]
            if content.endswith('```'):
                content = content[:-3]
            content = content.strip()

            tips = json.loads(content)
            return tips

        except Exception as e:
            print(f"Error generando consejos: {e}")
            # Retornar consejos por defecto
            return [
                "Mantén una hidratación adecuada bebiendo al menos 8 vasos de agua al día",
                "Incluye proteínas en cada comida para mantener la saciedad y masa muscular",
                "Consume 5 porciones de frutas y verduras diarias para obtener vitaminas y fibra",
                "Prefiere alimentos naturales y evita los ultraprocesados",
                "Planifica tus comidas con anticipación para tomar mejores decisiones alimenticias"
            ]

    @staticmethod
    def generate_weekly_report(weekly_data: Dict, user_goals: Dict) -> Dict:
        """
        Genera un reporte semanal detallado con análisis y recomendaciones

        Args:
            weekly_data: {
                'total_calories': int,
                'avg_daily_calories': float,
                'total_protein': float,
                'total_carbs': float,
                'total_fats': float,
                'meals_count': int,
                'daily_breakdown': List[Dict]
            }
            user_goals: Objetivos diarios del usuario

        Returns:
            {
                'summary': str,
                'achievements': List[str],
                'areas_to_improve': List[str],
                'recommendations': List[str],
                'next_week_goals': List[str]
            }
        """
        prompt = f"""Eres un nutricionista experto. Analiza el progreso semanal del usuario.

DATOS DE LA SEMANA:
- Calorías totales: {weekly_data.get('total_calories', 0)} kcal
- Promedio diario: {weekly_data.get('avg_daily_calories', 0)} kcal
- Proteínas totales: {weekly_data.get('total_protein', 0)}g
- Carbohidratos totales: {weekly_data.get('total_carbs', 0)}g
- Grasas totales: {weekly_data.get('total_fats', 0)}g
- Comidas registradas: {weekly_data.get('meals_count', 0)}

OBJETIVOS DIARIOS:
- Calorías: {user_goals.get('daily_calories', 2000)} kcal
- Proteínas: {user_goals.get('daily_protein', 75)}g
- Carbohidratos: {user_goals.get('daily_carbs', 250)}g
- Grasas: {user_goals.get('daily_fats', 70)}g

Genera un reporte completo que incluya:
1. Un resumen general del progreso (2-3 oraciones)
2. Lista de 3 logros alcanzados esta semana
3. Lista de 2-3 áreas para mejorar
4. Lista de 3-4 recomendaciones específicas para la próxima semana
5. Lista de 2-3 objetivos concretos para la próxima semana

IMPORTANTE: Responde SOLO con un JSON válido, sin texto adicional. Formato:
{{
  "summary": "Resumen general aquí",
  "achievements": ["Logro 1", "Logro 2", "Logro 3"],
  "areas_to_improve": ["Área 1", "Área 2"],
  "recommendations": ["Recomendación 1", "Recomendación 2", "Recomendación 3"],
  "next_week_goals": ["Objetivo 1", "Objetivo 2", "Objetivo 3"]
}}
"""

        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "Eres un nutricionista experto. Respondes SOLO con JSON válido, sin texto adicional."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=1000
            )

            content = response.choices[0].message.content.strip()
            # Limpiar posibles markdown
            if content.startswith('```json'):
                content = content[7:]
            if content.startswith('```'):
                content = content[3:]
            if content.endswith('```'):
                content = content[:-3]
            content = content.strip()

            report = json.loads(content)
            return report

        except Exception as e:
            print(f"Error generando reporte: {e}")
            return {
                "summary": "Reporte semanal no disponible temporalmente. Sigue registrando tus comidas para obtener análisis personalizados.",
                "achievements": [],
                "areas_to_improve": [],
                "recommendations": [],
                "next_week_goals": []
            }

    @staticmethod
    def generate_dish_recommendations(
        user_history: List[str],
        current_macros: Dict,
        goals: Dict,
        region_preference: Optional[str] = None
    ) -> List[Dict]:
        """
        Genera recomendaciones de platos específicos basados en el historial

        Args:
            user_history: Lista de nombres de platos consumidos recientemente
            current_macros: Macros consumidos hoy
            goals: Objetivos nutricionales del usuario
            region_preference: 'Costa', 'Sierra', 'Oriente' o None

        Returns:
            Lista de 5-7 platos recomendados con información nutricional
        """
        region_text = f"Prefiere platos de la región {region_preference} de Ecuador." if region_preference else "Considera platos de todas las regiones de Ecuador."

        prompt = f"""Eres un experto en gastronomía ecuatoriana y nutrición.

El usuario ha consumido recientemente: {', '.join(user_history[:10]) if user_history else 'No hay historial aún'}

Macros consumidos hoy:
- Calorías: {current_macros.get('calories', 0)} kcal
- Proteínas: {current_macros.get('protein', 0)}g
- Carbohidratos: {current_macros.get('carbs', 0)}g
- Grasas: {current_macros.get('fats', 0)}g

Objetivos diarios:
- Calorías: {goals.get('daily_calories', 2000)} kcal
- Proteínas: {goals.get('daily_protein', 75)}g
- Carbohidratos: {goals.get('daily_carbs', 250)}g
- Grasas: {goals.get('daily_fats', 70)}g

{region_text}

Recomienda 6 platos ecuatorianos que:
1. Complementen sus necesidades nutricionales restantes
2. Sean variados y no repitan lo que ya comió
3. Sean platos reales de la gastronomía ecuatoriana

IMPORTANTE: Responde SOLO con un JSON válido, sin texto adicional. Formato:
[
  {{
    "name": "Nombre del plato",
    "description": "Descripción breve del plato",
    "region": "Costa|Sierra|Oriente",
    "calories": 380,
    "protein": 28,
    "carbs": 35,
    "fats": 12,
    "reason": "Por qué se recomienda"
  }},
  ...
]
"""

        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "Eres un experto en gastronomía ecuatoriana. Respondes SOLO con JSON válido, sin texto adicional."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.8,
                max_tokens=1500
            )

            content = response.choices[0].message.content.strip()
            # Limpiar posibles markdown
            if content.startswith('```json'):
                content = content[7:]
            if content.startswith('```'):
                content = content[3:]
            if content.endswith('```'):
                content = content[:-3]
            content = content.strip()

            dishes = json.loads(content)
            return dishes

        except Exception as e:
            print(f"Error generando recomendaciones de platos: {e}")
            return []
