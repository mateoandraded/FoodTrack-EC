from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MealViewSet

app_name = 'meals'

router = DefaultRouter()
router.register(r'', MealViewSet, basename='meal')

urlpatterns = [
    path('', include(router.urls)),
]
