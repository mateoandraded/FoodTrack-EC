from django.shortcuts import render
from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate, get_user_model
from accounts.serializers import RegisterSerializer, LoginSerializer, UserSerializer
# Create your views here.

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    #Post api/auth/register
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    