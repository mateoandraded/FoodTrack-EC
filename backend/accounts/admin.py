from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'first_name', 'last_name', 'city', 'is_active']
    list_filter = ['is_active', 'is_staff', 'city']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering = ['-date_joined']

    fieldsets = BaseUserAdmin.fieldsets + (
        ('Datos adicionales', {'fields': ('weight', 'height', 'age', 'city')}),
    )

    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Datos adicionales', {'fields': ('email', 'weight', 'height', 'age', 'city')}),
    )
