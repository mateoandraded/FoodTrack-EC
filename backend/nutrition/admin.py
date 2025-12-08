from django.contrib import admin
from .models import FoodNutrition


@admin.register(FoodNutrition)
class FoodNutritionAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'is_ecuadorian', 'region', 'calories', 'protein', 'carbs', 'fats']
    list_filter = ['category', 'is_ecuadorian', 'region']
    search_fields = ['name', 'description']
    ordering = ['name']
