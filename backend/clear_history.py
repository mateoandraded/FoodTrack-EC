
import os
import sys
import django

# Configurar entorno Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'FoodTrackEc.settings')
django.setup()

from meals.models import Meal

def clear_meals():
    count_before = Meal.objects.count()
    print(f"Encontradas {count_before} comidas.")
    
    confirm = input("¿Estás seguro de que quieres eliminar TODAS las comidas registradas? (y/n): ")
    if confirm.lower() == 'y':
        Meal.objects.all().delete()
        print("Comidas eliminadas exitosamente.")
    else:
        print("Operación cancelada.")

if __name__ == "__main__":
    clear_meals()
