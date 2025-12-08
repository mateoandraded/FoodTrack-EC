from django.contrib import admin
from .models import DailyStatistics


@admin.register(DailyStatistics)
class DailyStatisticsAdmin(admin.ModelAdmin):
    list_display = ['user', 'date', 'total_meals', 'total_calories', 'total_protein', 'total_carbs', 'total_fats']
    list_filter = ['date', 'user']
    search_fields = ['user__username']
    ordering = ['-date']
