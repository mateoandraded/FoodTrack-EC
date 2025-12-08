from rest_framework import serializers
from nutrition.models import FoodNutrition

class FoodNutritionSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source ="get_category_display" , read_only=True) 
    region_display = serializers.CharField(source="get_region_display", read_only=True)
    
    class Meta:
        model = FoodNutrition
        fields = ['id', 'name', 'name_variations', 'category', 'category_display',
                  'description', 'is_ecuadorian', 'region', 'region_display',
                  'calories', 'protein', 'carbs', 'fats', 'fiber', 'created_at']
        read_only_fields = ['id', 'created_at']
        