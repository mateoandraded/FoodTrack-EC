from django.db import models
from django.core.validators import MinValueValidator
# Create your models here.
class FoodNutrition(models.Model):
    #Esto puede cambiar, depende de la base de datos que se vaya a usar,
    #pero de igual manera, coloqué todos
    FOOD_CATEGORIES = [
        ('grains', 'Granos y Cereales'),
        ('tubers', 'Tubérculos'),
        ('vegetables', 'Vegetales'),
        ('fruits', 'Frutas'),
        ('proteins', 'Proteínas'),
        ('dairy', 'Lácteos'),
        ('fats', 'Grasas y Aceites'),
        ('sweets', 'Dulces y Postres'),
        ('beverages', 'Bebidas'),
        ('prepared', 'Comidas Preparadas'),
        ('other', 'Otros'),
    ] 

    REGIONS = [
        ('costa', 'Costa'),
        ('sierra', 'Sierra'),
        ('amazonia', 'Amazonía'),
        ('galapagos', 'Galápagos'),
        ('all', 'Todo Ecuador'),
        ("internacional","Internacional")
    ]

    #Identificadores 
    name = models.CharField(max_length=200, unique=True)
    name_variations = models.JSONField(default=list, blank=True)
    category = models.CharField(max_length=50, choices=FOOD_CATEGORIES, default="other")
    description = models.TextField(blank=True)

    #Dado de que agregué un apartado de internacional, lo mejor es indicar que un plato de comida es o no ecuatoriano
    is_ecuadorian = models.BooleanField(default=False)
    region = models.CharField(max_length=20, choices=REGIONS, default="all")

    # Información nutricional (por 100g )
    #MinvalueValidator es un validador de django que permite asegurarnos que cierto valor sea >= que el que le especifiquemos
    calories = models.FloatField(validators=[MinValueValidator(0)])
    protein = models.FloatField(validators=[MinValueValidator(0)])
    carbs = models.FloatField(validators=[MinValueValidator(0)])
    fats = models.FloatField(validators=[MinValueValidator(0)])
    fiber = models.FloatField(null=True, blank=True, validators=[MinValueValidator(0)])

    # Para RAG
    #Vector de busqueda de lo que escriba el usuario, para que OPENAI lo busque
    embedding = models.JSONField(null=True, blank=True)
    #Lista de platos
    search_keywords = models.JSONField(default=list, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Alimento'
        verbose_name_plural = 'Alimentos'
    
    def __str__(self):
        flag = "🇪🇨" if self.is_ecuadorian else ""
        return f"{flag} {self.name}"