from django.urls import path
from .views import StartCoachSessionView

urlpatterns = [
    path('start/', StartCoachSessionView.as_view(), name='coach_start'),
]
