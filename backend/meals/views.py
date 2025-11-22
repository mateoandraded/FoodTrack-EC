from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from datetime import timedelta
from .models import Meal, FoodItem
from .serializers import MealSerializer, MealCreateSerializer, FoodItemSerializer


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
        meal.estimated_calories = int(sum(item.calories for item in food_items))
        meal.estimated_protein = sum(item.protein for item in food_items)
        meal.estimated_carbs = sum(item.carbs for item in food_items)
        meal.estimated_fats = sum(item.fats for item in food_items)
        meal.analysis_status = 'completed' if food_items.exists() else 'pending'
        meal.save()
