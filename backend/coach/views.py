import uuid
from rest_framework import views, status, permissions
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta

from .models import CoachSession
from .graph import build_coach_graph
from accounts.utils import get_user_goals
from meals.models import Meal

class StartCoachSessionView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        user = request.user
        session_id = str(uuid.uuid4())
        
        # Get user goals and history
        user_goals = get_user_goals(user)
        week_ago = timezone.now() - timedelta(days=7)
        recent_meals = Meal.objects.filter(user=user, eaten_at__gte=week_ago)
        
        total_cal = sum(m.estimated_calories or 0 for m in recent_meals)
        total_prot = sum(m.estimated_protein or 0 for m in recent_meals)
        count = max(1, recent_meals.count())

        history_summary = {
            "goals": user_goals,
            "recent_meals_count": recent_meals.count(),
            "avg_daily_calories_last_week": total_cal / 7 if recent_meals.count() > 0 else 0,
            "avg_daily_protein_last_week": total_prot / 7 if recent_meals.count() > 0 else 0,
        }
        
        initial_state = {
            "user_id": user.id,
            "messages": [],
            "meal_summary": history_summary,
            "identified_gaps": [],
            "turn_count": 0,
            "phase": "start"
        }
        
        app = build_coach_graph()
        result = app.invoke(initial_state)
        
        messages = result.get("messages", [])
        last_msg = messages[-1]["content"] if messages else "Hola, soy tu coach."
        
        CoachSession.objects.create(
            user=user,
            session_id=session_id,
            messages=messages,
            turn_count=result.get("turn_count", 1)
        )
        
        return Response({
            "session_id": session_id,
            "question": last_msg
        }, status=status.HTTP_201_CREATED)
