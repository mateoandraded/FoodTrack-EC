"""
Views mejoradas con soporte para múltiples platos, validación de imágenes
y mejor manejo de errores.

CAMBIOS PRINCIPALES:
1. Validación de seguridad de imágenes
2. Soporte para detectar múltiples platos en una foto
3. Mejor logging y error handling
4. Sanitización de imágenes antes de guardar
"""
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.core.files.base import ContentFile
from datetime import timedelta
import logging

from .models import Meal, FoodItem
from .serializers import MealSerializer, MealCreateSerializer, FoodItemSerializer
from .services import (
    DishDetectionService,
    NutritionSearchService,
    AnalyticsService,
    RecommendationService
)
from .validators import ImageSecurityValidator, get_image_info
from .openai_service_improved import OpenAIRecommendationService

logger = logging.getLogger(__name__)


class MealViewSetImproved(viewsets.ModelViewSet):
    """
    ViewSet mejorado con:
    - Validación de seguridad de imágenes
    - Soporte para múltiples platos
    - Mejor error handling
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MealSerializer

    def get_queryset(self):
        return Meal.objects.filter(user=self.request.user)

    @action(detail=False, methods=['post'])
    def detect_from_photo(self, request):
        """
        Endpoint mejorado para detectar platos desde foto.

        MEJORAS:
        1. Validación de seguridad de la imagen
        2. Detección de múltiples platos
        3. Sanitización antes de guardar
        4. Mejor logging y error handling

        POST /api/meals/detect_from_photo/
        Body (multipart/form-data):
            - photo: archivo de imagen
            - meal_type: "breakfast" | "lunch" | "dinner" | "snack"
            - with_rag: true | false (opcional, default true)
            - detect_multiple: true | false (detectar múltiples platos, default false)

        Response:
            {
                "meal": {...},  # Meal principal
                "detection": {...},  # Resultado de YOLO/VGG/RAG
                "additional_meals": [...]  # Si detect_multiple=true
            }
        """
        photo = request.FILES.get('photo')
        meal_type = request.data.get('meal_type', 'other')
        with_rag = request.data.get('with_rag', 'true').lower() == 'true'
        detect_multiple = request.data.get('detect_multiple', 'false').lower() == 'true'

        if not photo:
            return Response(
                {'error': 'Se requiere una foto'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # 1. VALIDACIÓN DE SEGURIDAD
            logger.info(f"Validando imagen subida por {request.user.username}")

            # Obtener info de la imagen para logging
            image_info = get_image_info(photo)
            logger.info(f"Info de imagen: {image_info}")

            # Validar y sanitizar
            try:
                sanitized_image_bytes = ImageSecurityValidator.validate_and_sanitize(photo)
                logger.info("Imagen validada y sanitizada exitosamente")
            except Exception as e:
                logger.error(f"Validación de imagen falló: {e}")
                return Response(
                    {'error': f'Imagen inválida: {str(e)}'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # 2. DETECCIÓN DE PLATOS CON IA
            logger.info("Iniciando detección de platos con pipeline YOLO→VGG→RAG")
            detection_result = DishDetectionService.detect_from_bytes(
                sanitized_image_bytes,
                with_rag=with_rag
            )

            if detection_result.get('mode') == 'error':
                logger.error(f"Error en detección: {detection_result.get('error')}")
                return Response(
                    {'error': detection_result.get('error')},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

            # 3. PROCESAR RESULTADOS
            if detect_multiple and detection_result.get('mode') == 'yolo+vgg':
                # MODO: Detectar múltiples platos
                logger.info("Modo múltiples platos activado")
                return self._handle_multiple_dishes(
                    request,
                    detection_result,
                    sanitized_image_bytes,
                    photo.name,
                    meal_type,
                    with_rag
                )
            else:
                # MODO: Un solo plato (comportamiento por defecto)
                return self._handle_single_dish(
                    request,
                    detection_result,
                    sanitized_image_bytes,
                    photo.name,
                    meal_type
                )

        except Exception as e:
            logger.exception(f"Error inesperado en detect_from_photo: {e}")
            return Response(
                {'error': f'Error interno del servidor: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def _handle_single_dish(
        self,
        request,
        detection_result,
        image_bytes,
        image_name,
        meal_type
    ):
        """
        Maneja el caso de un solo plato detectado (comportamiento por defecto).
        """
        # Extraer información nutricional
        macros = None
        dish_name = None

        if 'rag' in detection_result:
            rag_data = detection_result['rag']
            if rag_data.get('found') is not False and 'error' not in rag_data:
                context_used = rag_data.get('context_used', {})
                macros = context_used.get('macros', {})
                dish_name = rag_data.get('name', 'Plato detectado')

        # Si no hay RAG, intentar YOLO/VGG
        if not dish_name and 'yolo' in detection_result:
            yolo_labels = detection_result['yolo'].get('labels', [])
            if yolo_labels:
                dish_name = yolo_labels[0]

        # Helper para obtener valores de macros
        def get_macro(data, keys):
            if not data:
                return 0
            for k in keys:
                if k in data and data[k] is not None:
                    try:
                        return float(data[k])
                    except (ValueError, TypeError):
                        continue
            return 0

        cal = get_macro(macros, ['calorias', 'calories', 'Calories', 'energy', 'Energy'])
        prot = get_macro(macros, ['proteina', 'protein', 'Protein'])
        carb = get_macro(macros, ['carbohidratos', 'carbs', 'Carbs'])
        fat = get_macro(macros, ['grasas', 'fat', 'Fat', 'fats'])

        # Crear Meal en la base de datos
        meal = Meal.objects.create(
            user=request.user,
            meal_type=meal_type,
            description=dish_name or 'Plato detectado',
            analysis_status='completed',
            detected_foods=detection_result,
            estimated_calories=int(cal) if cal > 0 else 0,
            estimated_protein=prot,
            estimated_carbs=carb,
            estimated_fats=fat
        )

        # Guardar la foto sanitizada
        meal.photo.save(
            image_name,
            ContentFile(image_bytes),
            save=True
        )

        logger.info(
            f"Meal creada: {meal.id} - {dish_name} - "
            f"{cal}kcal, {prot}g prot, {carb}g carbs, {fat}g fats"
        )

        return Response({
            'meal': MealSerializer(meal).data,
            'detection': detection_result
        }, status=status.HTTP_201_CREATED)

    def _handle_multiple_dishes(
        self,
        request,
        detection_result,
        image_bytes,
        image_name,
        meal_type,
        with_rag
    ):
        """
        Maneja el caso de múltiples platos detectados en una imagen.

        PROCESO:
        1. YOLO detecta N platos
        2. VGG refina cada uno
        3. RAG obtiene macros de cada plato
        4. Crea múltiples Meals (uno por plato)
        5. Suma total de macros
        """
        yolo_detections = detection_result.get('yolo', {}).get('raw', [])

        if not yolo_detections:
            logger.warning("No se detectaron platos. Fallback a modo single.")
            return self._handle_single_dish(
                request,
                detection_result,
                image_bytes,
                image_name,
                meal_type
            )

        logger.info(f"Detectados {len(yolo_detections)} platos en la imagen")

        created_meals = []
        total_calories = 0
        total_protein = 0
        total_carbs = 0
        total_fats = 0

        # Procesar cada plato detectado
        for idx, detection in enumerate(yolo_detections):
            dish_label = detection.get('vgg_label') or detection.get('class_name')
            confidence = detection.get('vgg_score', detection.get('conf', 0))

            logger.info(
                f"Procesando plato {idx+1}/{len(yolo_detections)}: "
                f"{dish_label} (conf: {confidence:.2f})"
            )

            # Obtener macros con RAG
            macros = None
            dish_name = dish_label

            if with_rag:
                try:
                    from src.rag.rag_integration import rag_analyze
                    rag_result = rag_analyze(dish_label, confidence)

                    if rag_result and 'context_used' in rag_result:
                        macros = rag_result['context_used'].get('macros', {})
                        dish_name = rag_result.get('name', dish_label)
                except Exception as e:
                    logger.warning(f"Error obteniendo RAG para {dish_label}: {e}")

            # Helper para macros
            def get_macro(data, keys):
                if not data:
                    return 0
                for k in keys:
                    if k in data and data[k] is not None:
                        try:
                            return float(data[k])
                        except:
                            continue
                return 0

            cal = get_macro(macros, ['calorias', 'calories'])
            prot = get_macro(macros, ['proteina', 'protein'])
            carb = get_macro(macros, ['carbohidratos', 'carbs'])
            fat = get_macro(macros, ['grasas', 'fats'])

            # Crear Meal individual
            meal = Meal.objects.create(
                user=request.user,
                meal_type=meal_type,
                description=f"{dish_name} (Plato {idx+1})",
                analysis_status='completed',
                detected_foods={
                    'dish_index': idx,
                    'total_dishes': len(yolo_detections),
                    'detection': detection,
                    'rag': macros
                },
                estimated_calories=int(cal) if cal > 0 else 0,
                estimated_protein=prot,
                estimated_carbs=carb,
                estimated_fats=fat
            )

            # Guardar imagen (todos comparten la misma)
            if idx == 0:
                # Solo el primero guarda la imagen completa
                meal.photo.save(image_name, ContentFile(image_bytes), save=True)
            else:
                # Los demás referencian a la misma (para ahorrar espacio)
                meal.photo = created_meals[0].photo
                meal.save()

            created_meals.append(meal)

            # Acumular totales
            total_calories += cal
            total_protein += prot
            total_carbs += carb
            total_fats += fat

        logger.info(
            f"Creados {len(created_meals)} meals. "
            f"Total: {total_calories}kcal, {total_protein}g prot"
        )

        # Retornar todos los meals creados
        return Response({
            'mode': 'multiple_dishes',
            'total_dishes': len(created_meals),
            'meals': MealSerializer(created_meals, many=True).data,
            'total_macros': {
                'calories': int(total_calories),
                'protein': round(total_protein, 1),
                'carbs': round(total_carbs, 1),
                'fats': round(total_fats, 1)
            },
            'detection': detection_result
        }, status=status.HTTP_201_CREATED)

    # Los demás métodos permanecen igual...
    # (today, week, weekly_analytics, etc.)
