from rest_framework import serializers
from meals.models import Meal, FoodItem
from accounts.serializers import UserSerializer
from nutrition.serializers import FoodNutritionSerializer

class FoodItemSerializer(serializers.ModelSerializer):
    food = FoodNutritionSerializer(read_only=True)
    
    class Meta:
        model = FoodItem
        fields = ['id', 'food', 'quantity', 'calories', 'protein', 'carbs', 'fats']

#Para el get
class MealSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    food_items = FoodItemSerializer(many=True, read_only=True)
    meal_type_display = serializers.CharField(source='get_meal_type_display', read_only=True)
    analysis_status_display = serializers.CharField(source='get_analysis_status_display', read_only=True)
    
    class Meta:
        model = Meal
        fields = ['id', 'user', 'description', 'photo', 'meal_type', 'meal_type_display',
                  'eaten_at', 'analysis_status', 'analysis_status_display', 
                  'detected_foods', 'estimated_calories', 'estimated_protein',
                  'estimated_carbs', 'estimated_fats', 'food_items', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'analysis_status', 'detected_foods', 
                            'estimated_calories', 'estimated_protein', 'estimated_carbs',
                            'estimated_fats', 'food_items', 'created_at', 'updated_at']

#Para el post
class MealCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Meal
        fields = ['description', 'photo', 'meal_type', 'eaten_at',
                  'estimated_calories', 'estimated_protein', 
                  'estimated_carbs', 'estimated_fats']



