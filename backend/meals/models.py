from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
# Create your models here.

#Se obtiene el usuario que subió la foto
User = get_user_model()

class Meal(models.Model):
    #Registro de las comidas
    MEAL_TYPES = [
        ("breakfast", "Desayuno"),
        ("lunch", "Almuerzo"),
        ("dinner", "Merienda"),
        ("snack", "Snack"),
        ("other", "Otro"),
    ]
    #Estado del análisis de la comida hecho por OpenCv+RAG
    STATUS_CHOICES = [
        ("pending","Pendiente"),
        ("analyzing","Analizando"),
        ("completed","Completado"),
        ("failed","Fallido"),
    ]
    #Relación del user con la comida
    user =  models.ForeignKey(User, on_delete=models.CASCADE, related_name="meals")
    description = models.TextField(blank=True)
    photo = models.ImageField(upload_to="meals/%Y/%m/%d", null=True, blank=True)
    meal_type = models.CharField(max_length=20, choices=MEAL_TYPES, default="other")
    eaten_at = models.DateTimeField(default=timezone.now) #Por defecto, se hará que apenas tome la foto, sea la hora que se comió

    #Sección de analisis de comida
    analysis_status = models.CharField(max_length=20,choices=STATUS_CHOICES, default="pending")
    detected_foods = models.JSONField(null=True, blank=True)
    estimated_calories = models.IntegerField(null=True, blank=True)
    estimated_protein = models.FloatField(null=True, blank=True)
    estimated_carbs = models.FloatField(null=True, blank=True)
    estimated_fats = models.FloatField(null=True, blank=True)
    estimated_fiber = models.FloatField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-eaten_at"]
        verbose_name = "Comida"
        verbose_name_plural = "Comidas"

    def __str__(self):
        return f"{self.user.username} - {self.get_meal_type_display()} - {self.eaten_at.date()}"

class FoodItem(models.Model):
    #Aquí se separan los alimentos específicos de las comidas que cargamos
    meal = models.ForeignKey(Meal, on_delete=models.CASCADE, related_name="food_items")
    food = models.ForeignKey("nutrition.FoodNutrition", on_delete=models.SET_NULL, null=True)
    quantity = models.FloatField(help_text="Cantidad en gramos")
    calories = models.FloatField()
    protein = models.FloatField()
    carbs = models.FloatField()
    fats = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Alimento en Comida"
        verbose_name_plural = "Alimentos en Comidas" 

    def __str__(self):
        return f'{self.food.name if self.food else "Unknown"}'
