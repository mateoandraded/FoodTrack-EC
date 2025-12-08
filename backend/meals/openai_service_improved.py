"""
Servicio mejorado para integración con OpenAI.
Incluye retry logic, rate limiting y mejor manejo de errores.
"""
import os
import json
import time
from typing import Dict, List, Any, Optional
from openai import OpenAI, APIError, RateLimitError, APIConnectionError
from django.conf import settings
from functools import wraps
import logging

# Configurar logging
logger = logging.getLogger(__name__)

# Inicializar cliente OpenAI
api_key = getattr(settings, 'OPENAI_API_KEY', None) or os.getenv('OPENAI_API_KEY')
client = OpenAI(api_key=api_key) if api_key else None

# Configuración de retry
MAX_RETRIES = 3
RETRY_DELAY = 2  # segundos
TIMEOUT = 30  # segundos


def _check_client():
    """Verifica si el cliente OpenAI está disponible"""
    if client is None:
        raise ValueError(
            "OpenAI API key no configurada. "
            "Agregue OPENAI_API_KEY a su archivo .env en la raíz del proyecto."
        )


def retry_on_api_error(max_retries=MAX_RETRIES, delay=RETRY_DELAY):
    """
    Decorator para reintentar llamadas a API de OpenAI en caso de error temporal.

    Maneja:
    - Rate limiting (429)
    - Errores de conexión
    - Timeouts
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            last_exception = None

            for attempt in range(max_retries):
                try:
                    return func(*args, **kwargs)

                except RateLimitError as e:
                    last_exception = e
                    wait_time = delay * (2 ** attempt)  # Exponential backoff
                    logger.warning(
                        f"Rate limit alcanzado. Reintentando en {wait_time}s "
                        f"(intento {attempt + 1}/{max_retries})"
                    )
                    time.sleep(wait_time)

                except APIConnectionError as e:
                    last_exception = e
                    logger.warning(
                        f"Error de conexión. Reintentando en {delay}s "
                        f"(intento {attempt + 1}/{max_retries})"
                    )
                    time.sleep(delay)

                except APIError as e:
                    # Errores 5xx (servidor) se pueden reintentar
                    if hasattr(e, 'status_code') and 500 <= e.status_code < 600:
                        last_exception = e
                        logger.warning(
                            f"Error del servidor OpenAI ({e.status_code}). "
                            f"Reintentando... (intento {attempt + 1}/{max_retries})"
                        )
                        time.sleep(delay)
                    else:
                        # Errores 4xx (cliente) no se reintentan
                        raise

                except Exception as e:
                    # Otros errores no se reintentan
                    logger.error(f"Error inesperado en llamada a OpenAI: {e}")
                    raise

            # Si llegamos aquí, agotamos los reintentos
            logger.error(
                f"Agotados {max_retries} reintentos. Último error: {last_exception}"
            )
            raise last_exception

        return wrapper
    return decorator


def _clean_json_response(content: str) -> str:
    """
    Limpia respuestas de GPT que pueden venir con markdown.

    GPT a veces responde con ```json ... ``` aunque se le pida solo JSON.
    """
    content = content.strip()

    # Eliminar bloques de código markdown
    if content.startswith('```json'):
        content = content[7:]
    elif content.startswith('```'):
        content = content[3:]

    if content.endswith('```'):
        content = content[:-3]

    return content.strip()


class OpenAIRecommendationService:
    """Servicio mejorado para generar recomendaciones personalizadas con GPT"""

    @staticmethod
    @retry_on_api_error(max_retries=3, delay=2)
    def generate_daily_meal_plan(user_stats: Dict, user_goals: Dict) -> List[Dict]:
        """
        Genera un plan de comidas personalizado para el día.

        Incluye:
        - Retry automático en caso de errores temporales
        - Validación de respuesta JSON
        - Fallback a plan por defecto si falla

        Args:
            user_stats: Estadísticas actuales del usuario
            user_goals: Objetivos nutricionales

        Returns:
            Lista de comidas sugeridas
        """
        _check_client()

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

IMPORTANTE: Responde SOLO con un JSON válido, sin texto adicional. Formato exacto:
[
  {{
    "time": "Desayuno (7:00 AM)",
    "meal": "Nombre del plato",
    "calories": 350,
    "reason": "Por qué se recomienda este plato"
  }}
]
"""

        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "Eres un nutricionista experto. Respondes SOLO con JSON válido, sin texto adicional antes ni después."
                    },
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=1000,
                timeout=TIMEOUT
            )

            content = response.choices[0].message.content
            content = _clean_json_response(content)

            # Validar JSON
            meal_plan = json.loads(content)

            # Validar estructura
            if not isinstance(meal_plan, list) or len(meal_plan) == 0:
                raise ValueError("Respuesta no es una lista válida")

            # Validar cada elemento
            for meal in meal_plan:
                if not all(k in meal for k in ['time', 'meal', 'calories', 'reason']):
                    raise ValueError(f"Elemento de plan incompleto: {meal}")

            logger.info(f"Plan de comidas generado exitosamente: {len(meal_plan)} comidas")
            return meal_plan

        except json.JSONDecodeError as e:
            logger.error(f"Error decodificando JSON de GPT: {e}. Respuesta: {content[:200]}")
            return OpenAIRecommendationService._get_default_meal_plan()

        except Exception as e:
            logger.error(f"Error generando plan de comidas: {e}")
            return OpenAIRecommendationService._get_default_meal_plan()

    @staticmethod
    def _get_default_meal_plan() -> List[Dict]:
        """Plan de comidas por defecto cuando falla GPT"""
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
    @retry_on_api_error(max_retries=3, delay=2)
    def generate_nutrition_tips(user_stats: Dict, user_history: List[Dict]) -> List[str]:
        """
        Genera consejos de nutrición personalizados.

        Args:
            user_stats: Estadísticas actuales
            user_history: Historial de comidas

        Returns:
            Lista de 5 consejos
        """
        _check_client()

        prompt = f"""Eres un nutricionista experto.

Basándote en el consumo del usuario:
- Calorías consumidas hoy: {user_stats.get('consumed_calories', 0)} kcal
- Proteínas: {user_stats.get('consumed_protein', 0)}g
- Carbohidratos: {user_stats.get('consumed_carbs', 0)}g
- Grasas: {user_stats.get('consumed_fats', 0)}g

Comidas recientes: {json.dumps(user_history[:5], ensure_ascii=False)}

Genera 5 consejos específicos y personalizados de nutrición para este usuario.
Los consejos deben ser prácticos, motivadores y específicos a sus patrones de alimentación.

IMPORTANTE: Responde SOLO con un array JSON de strings, sin texto adicional. Formato exacto:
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
                    {
                        "role": "system",
                        "content": "Eres un nutricionista experto. Respondes SOLO con JSON válido."
                    },
                    {"role": "user", "content": prompt}
                ],
                temperature=0.8,
                max_tokens=500,
                timeout=TIMEOUT
            )

            content = response.choices[0].message.content
            content = _clean_json_response(content)

            tips = json.loads(content)

            # Validar que sea lista de strings
            if not isinstance(tips, list) or not all(isinstance(t, str) for t in tips):
                raise ValueError("Respuesta no es lista de strings")

            logger.info(f"Consejos generados: {len(tips)} tips")
            return tips

        except Exception as e:
            logger.error(f"Error generando consejos: {e}")
            return OpenAIRecommendationService._get_default_tips()

    @staticmethod
    def _get_default_tips() -> List[str]:
        """Consejos por defecto cuando falla GPT"""
        return [
            "Mantén una hidratación adecuada bebiendo al menos 8 vasos de agua al día",
            "Incluye proteínas en cada comida para mantener la saciedad y masa muscular",
            "Consume 5 porciones de frutas y verduras diarias para obtener vitaminas y fibra",
            "Prefiere alimentos naturales y evita los ultraprocesados",
            "Planifica tus comidas con anticipación para tomar mejores decisiones alimenticias"
        ]

    @staticmethod
    @retry_on_api_error(max_retries=3, delay=2)
    def generate_weekly_report(weekly_data: Dict, user_goals: Dict) -> Dict:
        """
        Genera un reporte semanal detallado con análisis y recomendaciones.

        Args:
            weekly_data: Datos de la semana
            user_goals: Objetivos del usuario

        Returns:
            Diccionario con reporte completo
        """
        _check_client()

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

IMPORTANTE: Responde SOLO con un JSON válido, sin texto adicional. Formato exacto:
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
                    {
                        "role": "system",
                        "content": "Eres un nutricionista experto. Respondes SOLO con JSON válido."
                    },
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=1000,
                timeout=TIMEOUT
            )

            content = response.choices[0].message.content
            content = _clean_json_response(content)

            report = json.loads(content)

            # Validar estructura mínima
            required_keys = ['summary', 'achievements', 'areas_to_improve', 'recommendations', 'next_week_goals']
            if not all(k in report for k in required_keys):
                raise ValueError(f"Reporte incompleto. Claves requeridas: {required_keys}")

            logger.info("Reporte semanal generado exitosamente")
            return report

        except Exception as e:
            logger.error(f"Error generando reporte: {e}")
            return {
                "summary": "Reporte semanal no disponible temporalmente. Sigue registrando tus comidas para obtener análisis personalizados.",
                "achievements": [],
                "areas_to_improve": [],
                "recommendations": [],
                "next_week_goals": []
            }

    @staticmethod
    @retry_on_api_error(max_retries=2, delay=2)
    def generate_dish_recommendations(
        user_history: List[str],
        current_macros: Dict,
        goals: Dict,
        region_preference: Optional[str] = None
    ) -> List[Dict]:
        """
        Genera recomendaciones de platos específicos.

        Args:
            user_history: Lista de platos recientes
            current_macros: Macros consumidos hoy
            goals: Objetivos nutricionales
            region_preference: Región ecuatoriana preferida

        Returns:
            Lista de platos recomendados
        """
        _check_client()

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

IMPORTANTE: Responde SOLO con un JSON válido, sin texto adicional. Formato exacto:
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
  }}
]
"""

        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "Eres un experto en gastronomía ecuatoriana. Respondes SOLO con JSON válido."
                    },
                    {"role": "user", "content": prompt}
                ],
                temperature=0.8,
                max_tokens=1500,
                timeout=TIMEOUT
            )

            content = response.choices[0].message.content
            content = _clean_json_response(content)

            dishes = json.loads(content)

            logger.info(f"Recomendaciones de platos generadas: {len(dishes)} platos")
            return dishes

        except Exception as e:
            logger.error(f"Error generando recomendaciones de platos: {e}")
            return []
