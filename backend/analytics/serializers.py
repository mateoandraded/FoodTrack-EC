from rest_framework import serializers
from analytics.models import DailyStatistics


class DailyStatisticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyStatistics
        fields = ['id', 'date', 'total_meals', 'total_calories', 'total_protein',
                  'total_carbs', 'total_fats', 'meal_distribution', 'created_at']
        read_only_fields = ['id', 'created_at']