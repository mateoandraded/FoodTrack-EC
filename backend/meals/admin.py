from django.contrib import admin
from .models import Meal, FoodItem


class FoodItemInline(admin.TabularInline):
    model = FoodItem
    extra = 0


@admin.register(Meal)
class MealAdmin(admin.ModelAdmin):
    list_display = ['user', 'meal_type', 'eaten_at', 'analysis_status', 'estimated_calories']
    list_filter = ['meal_type', 'analysis_status', 'eaten_at']
    search_fields = ['user__username', 'description']
    ordering = ['-eaten_at']
    inlines = [FoodItemInline]


@admin.register(FoodItem)
class FoodItemAdmin(admin.ModelAdmin):
    list_display = ['meal', 'food', 'quantity', 'calories', 'protein', 'carbs', 'fats']
    list_filter = ['food__category']
    search_fields = ['meal__user__username', 'food__name']
