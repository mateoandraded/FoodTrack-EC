from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.core.files.base import ContentFile
from datetime import timedelta
from .models import Meal, FoodItem
from .serializers import MealSerializer, MealCreateSerializer, FoodItemSerializer
from .services import (
    DishDetectionService,
    NutritionSearchService,
    AnalyticsService,
    RecommendationService
)
from .openai_service import OpenAIRecommendationService


class MealViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['meal_type', 'analysis_status']
    ordering_fields = ['eaten_at', 'created_at']
    ordering = ['-eaten_at']

    def get_queryset(self):
        return Meal.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return MealCreateSerializer
        return MealSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def today(self, request):
        today = timezone.now().date()
        meals = self.get_queryset().filter(eaten_at__date=today)
        serializer = MealSerializer(meals, many=True)

        totals = {
            'total_meals': meals.count(),
            'total_calories': sum(m.estimated_calories or 0 for m in meals),
            'total_protein': sum(m.estimated_protein or 0 for m in meals),
            'total_carbs': sum(m.estimated_carbs or 0 for m in meals),
            'total_fats': sum(m.estimated_fats or 0 for m in meals),
        }

        return Response({
            'date': today,
            'meals': serializer.data,
            'totals': totals
        })

    @action(detail=False, methods=['get'])
    def week(self, request):
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)
        meals = self.get_queryset().filter(eaten_at__date__gte=week_ago)
        serializer = MealSerializer(meals, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def by_type(self, request):
        meal_type = request.query_params.get('type', None)
        if meal_type:
            meals = self.get_queryset().filter(meal_type=meal_type)
        else:
            meals = self.get_queryset().none()

        page = self.paginate_queryset(meals)
        if page is not None:
            serializer = MealSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = MealSerializer(meals, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def meal_types(self, request):
        return Response(dict(Meal.MEAL_TYPES))

    @action(detail=True, methods=['post'])
    def add_food_item(self, request, pk=None):
        meal = self.get_object()
        food_id = request.data.get('food_id')
        quantity = request.data.get('quantity', 100)

        from nutrition.models import FoodNutrition
        try:
            food = FoodNutrition.objects.get(id=food_id)
        except FoodNutrition.DoesNotExist:
            return Response({'error': 'Alimento no encontrado'},
                          status=status.HTTP_404_NOT_FOUND)

        # Calcular valores nutricionales
        factor = quantity / 100
        food_item = FoodItem.objects.create(
            meal=meal,
            food=food,
            quantity=quantity,
            calories=food.calories * factor,
            protein=food.protein * factor,
            carbs=food.carbs * factor,
            fats=food.fats * factor
        )

        self._update_meal_totals(meal)
        return Response(FoodItemSerializer(food_item).data,
                       status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'])
    def remove_food_item(self, request, pk=None):
        meal = self.get_object()
        item_id = request.query_params.get('item_id')

        try:
            food_item = FoodItem.objects.get(id=item_id, meal=meal)
            food_item.delete()
            self._update_meal_totals(meal)
            return Response({'message': 'Alimento eliminado'})
        except FoodItem.DoesNotExist:
            return Response({'error': 'Alimento no encontrado en esta comida'},
                          status=status.HTTP_404_NOT_FOUND)

    def _update_meal_totals(self, meal):
        food_items = meal.food_items.all()
        if food_items.exists():
            meal.estimated_calories = int(sum(item.calories for item in food_items))
            meal.estimated_protein = float(sum(item.protein for item in food_items))
            meal.estimated_carbs = float(sum(item.carbs for item in food_items))
            meal.estimated_fats = float(sum(item.fats for item in food_items))
            meal.analysis_status = 'completed'
        else:
            meal.estimated_calories = None
            meal.estimated_protein = None
            meal.estimated_carbs = None
            meal.estimated_fats = None
            meal.analysis_status = 'pending'
        meal.save()

    @action(detail=False, methods=['post'])
    def analyze_photo(self, request):
        """
        Endpoint para SOLO analizar foto sin guardar (para verificación)

        POST /api/meals/analyze_photo/
        Body (multipart/form-data):
            - photo: archivo de imagen
            - with_rag: true | false (opcional, default true)

        Response:
            {
                "name": "Encebollado",
                "calories": 365,
                "protein": 23.5,
                "carbs": 32.1,
                "fats": 14.2,
                "detection": {...}
            }
        """
        photo = request.FILES.get('photo')
        with_rag = request.data.get('with_rag', 'true').lower() == 'true'

        if not photo:
            return Response(
                {'error': 'Se requiere una foto'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # 1. Detectar plato con IA
            image_bytes = photo.read()
            detection_result = DishDetectionService.detect_from_bytes(
                image_bytes, with_rag=with_rag
            )

            if detection_result.get('mode') == 'error':
                return Response(
                    {'error': detection_result.get('error')},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

            # 2. Extraer información nutricional del RAG
            macros = {}
            dish_name = 'Plato detectado'

            if 'rag' in detection_result:
                rag_data = detection_result['rag']
                if rag_data.get('found') is not False and 'error' not in rag_data:
                    context_used = rag_data.get('context_used', {})
                    macros = context_used.get('macros', {})
                    dish_name = rag_data.get('name', 'Plato detectado')

            # Si no hay nombre del RAG, intentar del YOLO/VGG
            if dish_name == 'Plato detectado' and 'yolo' in detection_result:
                yolo_labels = detection_result['yolo'].get('labels', [])
                if yolo_labels:
                    dish_name = yolo_labels[0].replace('_', ' ').title()

            # Helper para extraer macros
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

            # Retornar datos para verificación (sin guardar)
            return Response({
                'name': dish_name,
                'calories': int(get_macro(macros, ['calorias', 'calories', 'Calories', 'energy'])),
                'protein': round(get_macro(macros, ['proteina', 'protein', 'Protein']), 1),
                'carbs': round(get_macro(macros, ['carbohidratos', 'carbs', 'Carbs']), 1),
                'fats': round(get_macro(macros, ['grasas', 'fat', 'Fat', 'fats']), 1),
                'fiber': round(get_macro(macros, ['fibra', 'fiber', 'Fiber']), 1),
                'detection': detection_result
            })

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['post'])
    def save_verified_meal(self, request):
        """
        Guarda una comida después de verificación del usuario

        POST /api/meals/save_verified_meal/
        Body (multipart/form-data):
            - photo: archivo de imagen
            - meal_type: tipo de comida
            - name: nombre verificado del plato
            - calories: calorías verificadas
            - protein: proteína verificada
            - carbs: carbohidratos verificados
            - fats: grasas verificadas
        """
        photo = request.FILES.get('photo')
        meal_type = request.data.get('meal_type', 'other')
        name = request.data.get('name', 'Plato')
        calories = request.data.get('calories', 0)
        protein = request.data.get('protein', 0)
        carbs = request.data.get('carbs', 0)
        fats = request.data.get('fats', 0)

        if not photo:
            return Response(
                {'error': 'Se requiere una foto'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            image_bytes = photo.read()

            # Crear Meal con datos verificados por el usuario
            meal = Meal.objects.create(
                user=request.user,
                meal_type=meal_type,
                description=name,
                analysis_status='completed',
                estimated_calories=int(calories) if calories else 0,
                estimated_protein=float(protein) if protein else 0,
                estimated_carbs=float(carbs) if carbs else 0,
                estimated_fats=float(fats) if fats else 0
            )

            # Guardar la foto
            photo.seek(0)
            meal.photo.save(photo.name, ContentFile(image_bytes), save=True)

            return Response({
                'meal': MealSerializer(meal).data,
                'message': 'Comida guardada exitosamente'
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['post'])
    def detect_from_photo(self, request):
        """
        Endpoint principal para detectar platos desde foto

        POST /api/meals/detect_from_photo/
        Body (multipart/form-data):
            - photo: archivo de imagen
            - meal_type: "breakfast" | "lunch" | "dinner" | "snack"
            - with_rag: true | false (opcional, default true)

        Response:
            {
                "meal": {...},
                "detection": {...}
            }
        """
        photo = request.FILES.get('photo')
        meal_type = request.data.get('meal_type', 'other')
        with_rag = request.data.get('with_rag', 'true').lower() == 'true'

        if not photo:
            return Response(
                {'error': 'Se requiere una foto'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # 1. Detectar plato con IA
            image_bytes = photo.read()
            detection_result = DishDetectionService.detect_from_bytes(
                image_bytes, with_rag=with_rag
            )

            if detection_result.get('mode') == 'error':
                return Response(
                    {'error': detection_result.get('error')},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

            # 2. Extraer información nutricional
            macros = None
            dish_name = None

            if 'rag' in detection_result:
                rag_data = detection_result['rag']
                # Verificar si se encontró el plato
                if rag_data.get('found') is not False and 'error' not in rag_data:
                    # El RAG retorna los macros en context_used.macros
                    context_used = rag_data.get('context_used', {})
                    macros = context_used.get('macros', {})
                    dish_name = rag_data.get('name', 'Plato detectado')

            # Si no hay RAG o no se encontró, intentar extraer del YOLO/VGG
            if not dish_name and 'yolo' in detection_result:
                yolo_labels = detection_result['yolo'].get('labels', [])
                if yolo_labels:
                    dish_name = yolo_labels[0]

            # Helper to safely get macro value
            def get_macro(data, keys):
                if not data: return 0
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

            # 3. Crear Meal en la base de datos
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

            # Guardar la foto
            photo.seek(0)
            meal.photo.save(photo.name, ContentFile(image_bytes), save=True)

            return Response({
                'meal': MealSerializer(meal).data,
                'detection': detection_result
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['post'])
    def update_latest_nutrition(self, request):
        """
        Actualiza la información nutricional de la última comida del usuario
        (usado después de verificación manual)

        POST /api/meals/update_latest_nutrition/
        Body:
            - description: nombre del plato (opcional)
            - estimated_calories: calorías (opcional)
            - estimated_protein: proteína en g (opcional)
            - estimated_carbs: carbohidratos en g (opcional)
            - estimated_fats: grasas en g (opcional)
        """
        try:
            # Obtener la última comida del usuario
            latest_meal = self.get_queryset().order_by('-created_at').first()
            
            if not latest_meal:
                return Response(
                    {'error': 'No se encontró ninguna comida reciente'},
                    status=status.HTTP_404_NOT_FOUND
                )

            # Actualizar campos si se proporcionan
            if 'description' in request.data:
                latest_meal.description = request.data['description']
            if 'estimated_calories' in request.data:
                latest_meal.estimated_calories = int(request.data['estimated_calories'])
            if 'estimated_protein' in request.data:
                latest_meal.estimated_protein = float(request.data['estimated_protein'])
            if 'estimated_carbs' in request.data:
                latest_meal.estimated_carbs = float(request.data['estimated_carbs'])
            if 'estimated_fats' in request.data:
                latest_meal.estimated_fats = float(request.data['estimated_fats'])
            
            latest_meal.save()

            return Response({
                'message': 'Comida actualizada exitosamente',
                'meal': MealSerializer(latest_meal).data
            })

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def weekly_analytics(self, request):
        """
        Endpoint para obtener análisis semanal

        GET /api/meals/weekly_analytics/
        """
        try:
            result = AnalyticsService.analyze_user_week(self.get_queryset())
            return Response(result)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def smart_recommendations(self, request):
        """
        Endpoint para obtener recomendaciones inteligentes

        GET /api/meals/smart_recommendations/
        """
        try:
            user_goals = {
                'calories': int(request.query_params.get('goal_calories', 2000)),
                'protein': int(request.query_params.get('goal_protein', 75)),
                'carbs': int(request.query_params.get('goal_carbs', 250)),
                'fats': int(request.query_params.get('goal_fats', 70)),
                'fiber': int(request.query_params.get('goal_fiber', 25))
            }

            recommendations = RecommendationService.get_recommendations(
                self.get_queryset(), user_goals
            )
            return Response(recommendations)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def search_nutrition(self, request):
        """
        Endpoint para buscar información nutricional

        GET /api/meals/search_nutrition/?q=encebollado
        """
        query = request.query_params.get('q', '')
        top_k = int(request.query_params.get('top_k', 5))

        if not query:
            return Response(
                {'error': 'Se requiere parámetro "q"'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            results = NutritionSearchService.search(query, top_k=top_k)
            return Response(results)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def daily_meal_plan(self, request):
        """
        Genera un plan de comidas personalizado para el día usando GPT

        GET /api/meals/daily_meal_plan/
        """
        try:
            # Obtener estadísticas del día actual
            today = timezone.now().date()
            today_meals = self.get_queryset().filter(eaten_at__date=today)

            user_stats = {
                'consumed_calories': sum(m.estimated_calories or 0 for m in today_meals),
                'consumed_protein': sum(m.estimated_protein or 0 for m in today_meals),
                'consumed_carbs': sum(m.estimated_carbs or 0 for m in today_meals),
                'consumed_fats': sum(m.estimated_fats or 0 for m in today_meals),
                'meals_eaten_today': [m.description for m in today_meals if m.description]
            }

            # Obtener objetivos del usuario (usar valores por defecto si no tiene perfil personalizado)
            user_goals = {
                'daily_calories': 2000,
                'daily_protein': 150,
                'daily_carbs': 250,
                'daily_fats': 65
            }

            # Generar plan con GPT
            meal_plan = OpenAIRecommendationService.generate_daily_meal_plan(
                user_stats, user_goals
            )

            return Response({
                'plan': meal_plan,
                'user_stats': user_stats,
                'user_goals': user_goals
            })

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def nutrition_tips(self, request):
        """
        Genera consejos de nutrición personalizados usando GPT

        GET /api/meals/nutrition_tips/
        """
        try:
            # Obtener estadísticas del día actual
            today = timezone.now().date()
            today_meals = self.get_queryset().filter(eaten_at__date=today)

            user_stats = {
                'consumed_calories': sum(m.estimated_calories or 0 for m in today_meals),
                'consumed_protein': sum(m.estimated_protein or 0 for m in today_meals),
                'consumed_carbs': sum(m.estimated_carbs or 0 for m in today_meals),
                'consumed_fats': sum(m.estimated_fats or 0 for m in today_meals),
            }

            # Obtener historial reciente
            week_ago = timezone.now() - timedelta(days=7)
            recent_meals = self.get_queryset().filter(eaten_at__gte=week_ago)
            user_history = [
                {
                    'name': m.description,
                    'calories': m.estimated_calories or 0,
                    'date': m.eaten_at.isoformat()
                }
                for m in recent_meals
            ]

            # Generar consejos con GPT
            tips = OpenAIRecommendationService.generate_nutrition_tips(
                user_stats, user_history
            )

            return Response({'tips': tips})

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def weekly_report(self, request):
        """
        Genera un reporte semanal completo con análisis de GPT

        GET /api/meals/weekly_report/
        """
        try:
            # Obtener datos de la semana
            today = timezone.now().date()
            week_ago = today - timedelta(days=7)
            week_meals = self.get_queryset().filter(eaten_at__date__gte=week_ago)

            total_calories = sum(m.estimated_calories or 0 for m in week_meals)
            total_protein = sum(m.estimated_protein or 0 for m in week_meals)
            total_carbs = sum(m.estimated_carbs or 0 for m in week_meals)
            total_fats = sum(m.estimated_fats or 0 for m in week_meals)
            meals_count = week_meals.count()

            weekly_data = {
                'total_calories': total_calories,
                'avg_daily_calories': total_calories / 7 if meals_count > 0 else 0,
                'total_protein': total_protein,
                'total_carbs': total_carbs,
                'total_fats': total_fats,
                'meals_count': meals_count
            }

            user_goals = {
                'daily_calories': 2000,
                'daily_protein': 150,
                'daily_carbs': 250,
                'daily_fats': 65
            }

            # Generar reporte con GPT
            report = OpenAIRecommendationService.generate_weekly_report(
                weekly_data, user_goals
            )

            return Response({
                'report': report,
                'weekly_data': weekly_data
            })

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def dish_recommendations(self, request):
        """
        Genera recomendaciones de platos específicos usando GPT

        GET /api/meals/dish_recommendations/?region=Costa
        """
        try:
            # Obtener historial del usuario
            week_ago = timezone.now() - timedelta(days=14)
            recent_meals = self.get_queryset().filter(eaten_at__gte=week_ago)
            user_history = [m.description for m in recent_meals if m.description]

            # Obtener macros del día actual
            today = timezone.now().date()
            today_meals = self.get_queryset().filter(eaten_at__date=today)
            current_macros = {
                'calories': sum(m.estimated_calories or 0 for m in today_meals),
                'protein': sum(m.estimated_protein or 0 for m in today_meals),
                'carbs': sum(m.estimated_carbs or 0 for m in today_meals),
                'fats': sum(m.estimated_fats or 0 for m in today_meals),
            }

            goals = {
                'daily_calories': 2000,
                'daily_protein': 150,
                'daily_carbs': 250,
                'daily_fats': 65
            }

            region_preference = request.query_params.get('region', None)

            # Generar recomendaciones con GPT
            dishes = OpenAIRecommendationService.generate_dish_recommendations(
                user_history, current_macros, goals, region_preference
            )

            return Response({'recommendations': dishes})

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
