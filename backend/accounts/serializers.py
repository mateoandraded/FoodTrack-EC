from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate
from django.contrib.auth.password_validation import validate_password

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                  'weight', 'height', 'age', 'city', 'gender', 'goal_type', 
                  'target_calories', 'target_protein', 'target_carbs', 'target_fats',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True,
                                     validators=[validate_password],
                                     style={'input_type': 'password'})
    password2 = serializers.CharField(write_only=True, required=True,
                                      style={'input_type': 'password'},
                                      label='Confirmar contraseña')

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'first_name',
                  'last_name', 'weight', 'height', 'age', 'city', 'gender', 'goal_type',
                  'target_calories', 'target_protein', 'target_carbs', 'target_fats']
        extra_kwargs = {
            'first_name': {'required': False},
            'last_name': {'required': False},
            'email': {'required': True},
            'target_calories': {'required': False},
            'target_protein': {'required': False},
            'target_carbs': {'required': False},
            'target_fats': {'required': False},
        }

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password": "Las contraseñas no coinciden"})
        return attrs

    def create(self, validated_data):
        validated_data.pop("password2")
        
        # Extraer campos de metas personalizadas si existen
        custom_targets = {
            'target_calories': validated_data.get('target_calories'),
            'target_protein': validated_data.get('target_protein'),
            'target_carbs': validated_data.get('target_carbs'),
            'target_fats': validated_data.get('target_fats'),
        }
        
        user = User.objects.create_user(**validated_data)
        
        # Si NO se enviaron metas personalizadas (o alguna está vacía/0), calcularlas
        if not all(custom_targets.values()):
            user.calculate_nutritional_targets()
            
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True,
                                     style={'input_type': 'password'})

    def validate(self, attrs):
        user = authenticate(username=attrs.get('username'),
                          password=attrs.get('password'))

        if not user:
            raise serializers.ValidationError("Credenciales inválidas")
        if not user.is_active:
            raise serializers.ValidationError("Usuario desactivado")

        attrs['user'] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True,
                                        validators=[validate_password])
    new_password2 = serializers.CharField(required=True, write_only=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password2']:
            raise serializers.ValidationError({"new_password": "Las contraseñas no coinciden"})
        return attrs


class UpdateProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email', 'weight', 'height', 'age', 'city', 
                  'gender', 'goal_type', 'target_calories', 'target_protein', 
                  'target_carbs', 'target_fats']
