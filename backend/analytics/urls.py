from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DailyStatisticsViewSet, NutritionSummaryView

app_name = 'analytics'

router = DefaultRouter()
router.register(r'daily', DailyStatisticsViewSet, basename='daily-statistics')

urlpatterns = [
    path('', include(router.urls)),
    path('summary/', NutritionSummaryView.as_view(), name='nutrition-summary'),
]
