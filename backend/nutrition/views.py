from rest_framework import viewsets, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import FoodNutrition
from .serializers import FoodNutritionSerializer


class FoodNutritionViewSet(viewsets.ModelViewSet):
    queryset = FoodNutrition.objects.all()
    serializer_class = FoodNutritionSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'region', 'is_ecuadorian']
    search_fields = ['name', 'name_variations', 'description', 'search_keywords']
    ordering_fields = ['name', 'calories', 'protein', 'created_at']
    ordering = ['name']

    @action(detail=False, methods=['get'])
    def ecuadorian(self, request):
        # Filtrar solo alimentos ecuatorianos
        ecuadorian_foods = self.queryset.filter(is_ecuadorian=True)
        page = self.paginate_queryset(ecuadorian_foods)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(ecuadorian_foods, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def by_category(self, request):
        category = request.query_params.get('category', None)
        if category:
            foods = self.queryset.filter(category=category)
        else:
            foods = self.queryset.none()

        page = self.paginate_queryset(foods)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(foods, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def categories(self, request):
        return Response(dict(FoodNutrition.FOOD_CATEGORIES))

    @action(detail=False, methods=['get'])
    def regions(self, request):
        return Response(dict(FoodNutrition.REGIONS))
