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

    created_at =models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now_add=True)

    # Metadatos del Modelo User de django
    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"

    def __str__(self):
        return self.username