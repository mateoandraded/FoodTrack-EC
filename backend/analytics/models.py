from django.db import models
from django.contrib.auth import get_user_model
# Create your models here.
User = get_user_model()
class DailyStatistics(models.Model):
    #Estadísticas del usuario
    user = models.ForeignKey(User, on_delete = models.CASCADE, related_name="daily_stats")
    date = models.DateField()

    total_meals = models.IntegerField(default=0)
    total_calories = models.FloatField(default=0)
    total_protein = models.FloatField(default=0)
    total_carbs = models.FloatField(default=0)
    total_fats = models.FloatField(default=0)
    meal_distribution = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = [['user', 'date']]
        ordering = ['-date']
        verbose_name = 'Estadística Diaria'
        verbose_name_plural = 'Estadísticas Diarias'
    
    def __str__(self):
        return f"{self.user.username} - {self.date}"
    
    
    