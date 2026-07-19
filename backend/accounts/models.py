from django.db import models
# Sirve para extender las características del modelo User de django
from django.contrib.auth.models import AbstractUser
# Create your models here

class User(AbstractUser):
    #Se tienen los atributos básicos de User proporcionados por django
    #Adicionales
    weight = models.FloatField(null=True,blank=True, help_text="Peso en kg")
    height = models.FloatField(null=True, blank=True, help_text="Altura en cm")
    age = models.IntegerField(null=True,blank=True)
    city = models.CharField(max_length=100, blank=True, help_text="Ciudad de Ecuador")
    
    # Nuevos campos para perfil nutricional
    GENDER_CHOICES = [('M', 'Masculino'), ('F', 'Femenino')]
    GOAL_CHOICES = [
        ('loss', 'Bajar de peso'),
        ('gain', 'Subir de peso'),
        ('maintain', 'Mantener peso'),
        ('diabetes', 'Controlar nivel de azúcar'),
    ]
    
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES, null=True, blank=True)
    goal_type = models.CharField(max_length=20, choices=GOAL_CHOICES, null=True, blank=True)
    activity_level = models.FloatField(default=1.55, help_text="Factor de actividad física (TDEE)")
    
    # Metas Nutricionales (Calculadas o Personalizadas)
    target_calories = models.IntegerField(default=2000)
    target_protein = models.IntegerField(default=150)
    target_carbs = models.IntegerField(default=250)
    target_fats = models.IntegerField(default=65)
    target_fiber = models.IntegerField(default=25)

    created_at =models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now_add=True)

    # Metadatos del Modelo User de django
    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"

    def __str__(self):
        return self.username

    def calculate_nutritional_targets(self):
        """
        Calcula las metas nutricionales basándose en Mifflin-St Jeor y el objetivo del usuario.
        """
        if not (self.weight and self.height and self.age and self.gender):
            return  # No se puede calcular sin datos

        # 1. Conversión de peso (lbs -> kg)
        # Asumiendo que el input weight es en libras como pidió el usuario
        # Si el input fuera kg, esto cambiaría. El prompt dice "peso en lbs".
        # Guardaremos en la BD el valor tal cual, pero para la fórmula usamos kg.
        weight_kg = self.weight * 0.453592

        # 2. TMB (Mifflin-St Jeor)
        if self.gender == 'M':
            tmb = (10 * weight_kg) + (6.25 * self.height) - (5 * self.age) + 5
        else:
            tmb = (10 * weight_kg) + (6.25 * self.height) - (5 * self.age) - 161

        # 3. TDEE
        tdee = tmb * self.activity_level

        # 4. Ajuste según objetivo
        if self.goal_type == 'loss':
            daily_calories = tdee - 400
        elif self.goal_type == 'gain':
            daily_calories = tdee + 300
        else:
            # maintain y diabetes
            daily_calories = tdee

        # Asegurar un mínimo vital
        if daily_calories < 1200: daily_calories = 1200

        self.target_calories = int(daily_calories)

        # 5. Distribución de Macros
        if self.goal_type == 'diabetes':
            # Diabetes: Carbs 30%, Proteína 30%, Grasas 40% (Valores medios del rango solicitado)
            prot_cal = daily_calories * 0.30
            fat_cal = daily_calories * 0.40
            carb_cal = daily_calories - (prot_cal + fat_cal) # Resto (~30%)
        else:
            # Fórmula estándar solicitada (Proteína 2g/kg, Grasas 30%, Resto Carbs)
            prot_g = 2 * weight_kg
            prot_cal = prot_g * 4
            
            fat_cal = daily_calories * 0.30
            
            # Ajuste si proteína excede calorías disponibles (raro pero posible en déficit extremo)
            if (prot_cal + fat_cal) > daily_calories:
                prot_cal = daily_calories * 0.4 # Capped
                fat_cal = daily_calories * 0.3
            
            carb_cal = daily_calories - (prot_cal + fat_cal)

        # Conversión final a gramos
        self.target_protein = int(prot_cal / 4)
        self.target_fats = int(fat_cal / 9)
        self.target_carbs = int(carb_cal / 4)
        self.target_fiber = int((daily_calories / 1000) * 14)
        
        self.save()