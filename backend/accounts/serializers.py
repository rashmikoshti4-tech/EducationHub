# Register 

from rest_framework import serializers
from .models import Institution, User


# Validates and saves new user registration data
class RegisterSerializer(serializers.ModelSerializer):
    # Hide password in response and require at least 6 characters
    password = serializers.CharField(write_only=True, min_length=6)

    # Allow only Faculty, Student, or Parent (block self-admin signup)
    role = serializers.ChoiceField(
        choices=[
            User.Role.FACULTY,
            User.Role.STUDENT,
            User.Role.PARENT,
        ],
        default=User.Role.STUDENT,
        required=False,
    )

    # Optional link to an Institution (school or college)
    institution = serializers.PrimaryKeyRelatedField(
        queryset=Institution.objects.all(),
        required=False,
        allow_null=True,
    )

    # Prevent users from manually setting id or approval_status
    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "role", "institution", "approval_status"]
        read_only_fields = ["id", "approval_status"]

    # Hash password and force approval_status to PENDING_APPROVAL on signup
    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data["approval_status"] = User.ApprovalStatus.PENDING_APPROVAL
        user = User.objects.create_user(password=password, **validated_data)
        return user

#login ..

from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken


# Authenticates user credentials, checks approval status, and issues JWT tokens
class LoginSerializer(serializers.Serializer):
    # Login input fields
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    # Validate credentials, approval_status, and generate access/refresh tokens
    def validate(self, attrs):
        username = attrs.get("username")
        password = attrs.get("password")

        # Check username and password against Django auth backend
        user = authenticate(request=self.context.get("request"), username=username, password=password)
        if not user:
            raise serializers.ValidationError("Invalid username or password.")

        # Block inactive accounts
        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        # Block login until admin approves the account
        if user.approval_status == User.ApprovalStatus.PENDING_APPROVAL:
            raise serializers.ValidationError("Your account is pending admin approval.")

        # Block login if account was rejected
        if user.approval_status == User.ApprovalStatus.REJECTED:
            raise serializers.ValidationError("Your account registration was rejected.")

        # Generate rotated/blacklistable JWT token pair for approved user
        refresh = RefreshToken.for_user(user)

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.role,
                "approval_status": user.approval_status,
                "institution_id": user.institution_id,
            },
        }

# Return logged-in user's profile details
class UserProfileSerializer(serializers.ModelSerializer):
    institution_id = serializers.IntegerField(source="institution.id", read_only=True)

    class Meta:
        model = User
        fields = ("id", "username", "email", "role", "approval_status", "institution_id")


# Validate and blacklist refresh token on logout
class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()

    def save(self, **kwargs):
        try:
            token = RefreshToken(self.validated_data["refresh"])
            token.blacklist()
        except Exception:
            raise serializers.ValidationError({"refresh": "Invalid or expired token."})

# Approve or reject a user account via API
class AdminUserApprovalSerializer(serializers.Serializer):
    approval_status = serializers.ChoiceField(choices=["APPROVED", "REJECTED"])