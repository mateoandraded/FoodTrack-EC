from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate
from django.contrib.auth.password_validation import validate_password

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    #Serializer para mostrar la info del usuario
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                    'weight', 'height', 'age', 'city', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

class RegisterSerializer(serializers.ModelSerializer):
    #Serializer para el registro de nuevos usuarios, aquí se validan y crean usuarios
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password],style={'input_type': 'password'})
    password2 = serializers.CharField(write_only=True, required=True,style={'input_type': 'password'},label='Confirmar contraseña')
    
    class Meta: 
        model = User
        fields = ['username', 'email', 'password', 'password2', 'first_name', 'last_name', 'weight', 'height', 'age', 'city']
        extra_kwargs = {
              'first_name': {'required': False},
              'last_name': {'required': False},
              'email': {'required': True}
        }
    
    def validate_password(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password: " "Las contraseñas no coinciden"})
        return attrs
    def create(self, validated_data):
        #Crea el usuario con la contraseña
        validated_data.pop("password2")
        user = User.objects.create_user(**validated_data)
        return user
    