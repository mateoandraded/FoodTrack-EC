import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'FoodTrackEc.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

# Crear usuario de prueba
try:
    user = User.objects.get(username='admin')
    user.set_password('admin123')
    user.save()
    print('Password updated for admin user')
except User.DoesNotExist:
    user = User.objects.create_user(
        username='admin',
        email='admin@test.com',
        password='admin123'
    )
    print('Admin user created successfully')
