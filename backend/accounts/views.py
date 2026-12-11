# create your views here.
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import (
    AdminUserApprovalSerializer,
    LoginSerializer,
    LogoutSerializer,
    RegisterSerializer,
    UserProfileSerializer,
)

User = get_user_model()


# Handles one-time user registration with default PENDING_APPROVAL status
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {
                "message": "Registration successful. Your account is pending admin approval.",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "role": user.role,
                    "approval_status": user.approval_status,
                },
            },
            status=status.HTTP_201_CREATED,
        )


# Handles user login and returns JWT tokens only for APPROVED users
class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


# Get current logged-in user profile
class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)


# Logout user by blacklisting refresh token
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"detail": "Logged out successfully."}, status=status.HTTP_200_OK)


# Allow admin to approve or reject pending users
class AdminUserApprovalView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):
        # Allow only admin or staff users
        if getattr(request.user, "role", None) != "ADMIN" and not request.user.is_staff:
            return Response(
                {"detail": "Only admin users can approve or reject accounts."},
                status=status.HTTP_403_FORBIDDEN,
            )

        target_user = get_object_or_404(User, id=user_id)
        serializer = AdminUserApprovalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        target_user.approval_status = serializer.validated_data["approval_status"]
        target_user.save(update_fields=["approval_status"])

        return Response(
            {
                "id": target_user.id,
                "username": target_user.username,
                "approval_status": target_user.approval_status,
            },
            status=status.HTTP_200_OK,
        )
        