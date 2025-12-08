from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from django.db.models import Sum, Avg
from datetime import timedelta
from .models import DailyStatistics
from .serializers import DailyStatisticsSerializer
from meals.models import Meal


class DailyStatisticsViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = DailyStatisticsSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return DailyStatistics.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def today(self, request):
        today = timezone.now().date()
        stats = self._get_or_calculate_stats(request.user, today)
        return Response(stats)

    @action(detail=False, methods=['get'])
    def week(self, request):
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)

        stats = []
        current_date = week_ago
        while current_date <= today:
            day_stats = self._get_or_calculate_stats(request.user, current_date)
            stats.append(day_stats)
            current_date += timedelta(days=1)

        total_days = len(stats)
        weekly_summary = {
            'period': f'{week_ago} - {today}',
            'daily_stats': stats,
            'averages': {
                'avg_calories': sum(s['total_calories'] for s in stats) / total_days if total_days > 0 else 0,
                'avg_protein': sum(s['total_protein'] for s in stats) / total_days if total_days > 0 else 0,
                'avg_carbs': sum(s['total_carbs'] for s in stats) / total_days if total_days > 0 else 0,
                'avg_fats': sum(s['total_fats'] for s in stats) / total_days if total_days > 0 else 0,
                'avg_meals': sum(s['total_meals'] for s in stats) / total_days if total_days > 0 else 0,
            },
            'totals': {
                'total_calories': sum(s['total_calories'] for s in stats),
                'total_protein': sum(s['total_protein'] for s in stats),
                'total_carbs': sum(s['total_carbs'] for s in stats),
                'total_fats': sum(s['total_fats'] for s in stats),
                'total_meals': sum(s['total_meals'] for s in stats),
            }
        }
        return Response(weekly_summary)

    @action(detail=False, methods=['get'])
    def month(self, request):
        today = timezone.now().date()
        month_ago = today - timedelta(days=30)

        stats_queryset = self.get_queryset().filter(
            date__gte=month_ago,
            date__lte=today
        ).order_by('date')

        serializer = self.get_serializer(stats_queryset, many=True)

        stats_list = list(stats_queryset.values(
            'total_calories', 'total_protein', 'total_carbs', 'total_fats', 'total_meals'
        ))

        total_days = len(stats_list)
        monthly_summary = {
            'period': f'{month_ago} - {today}',
            'daily_stats': serializer.data,
            'summary': {
                'total_calories': sum(s['total_calories'] for s in stats_list),
                'total_protein': sum(s['total_protein'] for s in stats_list),
                'total_carbs': sum(s['total_carbs'] for s in stats_list),
                'total_fats': sum(s['total_fats'] for s in stats_list),
                'total_meals': sum(s['total_meals'] for s in stats_list),
                'avg_calories': sum(s['total_calories'] for s in stats_list) / total_days if total_days > 0 else 0,
                'avg_protein': sum(s['total_protein'] for s in stats_list) / total_days if total_days > 0 else 0,
                'avg_carbs': sum(s['total_carbs'] for s in stats_list) / total_days if total_days > 0 else 0,
                'avg_fats': sum(s['total_fats'] for s in stats_list) / total_days if total_days > 0 else 0,
            }
        }
        return Response(monthly_summary)

    @action(detail=False, methods=['post'])
    def recalculate(self, request):
        date_str = request.data.get('date')
        if date_str:
            from datetime import datetime
            try:
                date = datetime.strptime(date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response({'error': 'Formato de fecha inválido. Use YYYY-MM-DD'},
                              status=status.HTTP_400_BAD_REQUEST)
        else:
            date = timezone.now().date()

        stats = self._calculate_and_save_stats(request.user, date)
        return Response(stats)

    def _get_or_calculate_stats(self, user, date):
        try:
            stats = DailyStatistics.objects.get(user=user, date=date)
            return DailyStatisticsSerializer(stats).data
        except DailyStatistics.DoesNotExist:
            return self._calculate_stats(user, date)

    def _calculate_stats(self, user, date):
        meals = Meal.objects.filter(user=user, eaten_at__date=date)

        meal_distribution = {}
        for meal_type, _ in Meal.MEAL_TYPES:
            count = meals.filter(meal_type=meal_type).count()
            if count > 0:
                meal_distribution[meal_type] = count

        return {
            'date': date,
            'total_meals': meals.count(),
            'total_calories': sum(m.estimated_calories or 0 for m in meals),
            'total_protein': sum(m.estimated_protein or 0 for m in meals),
            'total_carbs': sum(m.estimated_carbs or 0 for m in meals),
            'total_fats': sum(m.estimated_fats or 0 for m in meals),
            'meal_distribution': meal_distribution,
        }

    def _calculate_and_save_stats(self, user, date):
        stats_data = self._calculate_stats(user, date)

        stats, _ = DailyStatistics.objects.update_or_create(
            user=user,
            date=date,
            defaults={
                'total_meals': stats_data['total_meals'],
                'total_calories': stats_data['total_calories'],
                'total_protein': stats_data['total_protein'],
                'total_carbs': stats_data['total_carbs'],
                'total_fats': stats_data['total_fats'],
                'meal_distribution': stats_data['meal_distribution'],
            }
        )

        return DailyStatisticsSerializer(stats).data


class NutritionSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        today = timezone.now().date()

        today_meals = Meal.objects.filter(user=user, eaten_at__date=today)
        week_ago = today - timedelta(days=7)
        week_meals = Meal.objects.filter(user=user, eaten_at__date__gte=week_ago)
        all_meals = Meal.objects.filter(user=user)

        return Response({
            'today': {
                'meals': today_meals.count(),
                'calories': sum(m.estimated_calories or 0 for m in today_meals),
                'protein': sum(m.estimated_protein or 0 for m in today_meals),
                'carbs': sum(m.estimated_carbs or 0 for m in today_meals),
                'fats': sum(m.estimated_fats or 0 for m in today_meals),
            },
            'week': {
                'meals': week_meals.count(),
                'calories': sum(m.estimated_calories or 0 for m in week_meals),
                'avg_daily_calories': sum(m.estimated_calories or 0 for m in week_meals) / 7,
            },
            'total': {
                'meals_recorded': all_meals.count(),
                'days_tracked': all_meals.dates('eaten_at', 'day').count(),
            }
        })
