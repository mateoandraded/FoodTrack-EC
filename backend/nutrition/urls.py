from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import FoodNutritionViewSet

app_name = 'nutrition'

router = DefaultRouter()
router.register(r'', FoodNutritionViewSet, basename='food-nutrition')

urlpatterns = [
    path('', include(router.urls)),
]
