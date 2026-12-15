from datetime import timedelta
import random

from django.conf import settings
from django.contrib.auth import authenticate
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Institution, LoginOTP, User, ParentStudentLink


def issue_jwt_tokens_for_user(user):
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


def send_2fa_otp(user):
    # Mark older unused OTPs as used
    LoginOTP.objects.filter(user=user, is_used=False).update(is_used=True)

    otp_code = f"{random.randint(100000, 999999)}"
    expires_at = timezone.now() + timedelta(minutes=5)
    LoginOTP.objects.create(user=user, code=otp_code, expires_at=expires_at)

    recipient = user.email or getattr(
        settings, "DEFAULT_FROM_EMAIL", "no-reply@educationhub.local"
    )
    sender = getattr(settings, "DEFAULT_FROM_EMAIL", "no-reply@educationhub.local")

    send_mail(
        subject="Education Hub - 2FA Login OTP",
        message=(
            f"Hello {user.username},\n\n"
            f"Your 2FA login OTP is: {otp_code}\n"
            f"It is valid for 5 minutes."
        ),
        from_email=sender,
        recipient_list=[recipient],
        fail_silently=False,
    )


# Validates and saves new user registration data
class RegisterSerializer(serializers.ModelSerializer):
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

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "password",
            "role",
            "institution",
            "approval_status",
        ]
        read_only_fields = ["id", "approval_status"]

    # Hash password and force approval_status to PENDING_APPROVAL on signup
    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data["approval_status"] = User.ApprovalStatus.PENDING_APPROVAL
        user = User.objects.create_user(password=password, **validated_data)
        return user


# Authenticates user credentials, checks approval status, and issues tokens or 2FA OTP
class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        username = attrs.get("username")
        password = attrs.get("password")

        user = authenticate(
            request=self.context.get("request"),
            username=username,
            password=password,
        )
        if not user:
            raise serializers.ValidationError("Invalid username or password.")

        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        if user.approval_status == User.ApprovalStatus.PENDING_APPROVAL:
            raise serializers.ValidationError("Your account is pending admin approval.")

        if user.approval_status == User.ApprovalStatus.REJECTED:
            raise serializers.ValidationError("Your account registration was rejected.")

        # Admin and Faculty require 2FA OTP before issuing JWT tokens
        if user.role in [User.Role.ADMIN, User.Role.FACULTY]:
            send_2fa_otp(user)
            return {
                "otp_required": True,
                "message": "2FA OTP sent. Please verify OTP to receive JWT tokens.",
                "username": user.username,
            }

        return issue_jwt_tokens_for_user(user)


# Verifies 2FA OTP for Admin / Faculty and returns JWT token pair
class Verify2FASerializer(serializers.Serializer):
    username = serializers.CharField()
    otp = serializers.CharField(max_length=6, min_length=6)

    def validate(self, attrs):
        username = attrs.get("username")
        otp_code = attrs.get("otp")

        user = User.objects.filter(username=username).first()
        if not user or not user.is_active:
            raise serializers.ValidationError("Invalid user or inactive account.")

        if user.approval_status != User.ApprovalStatus.APPROVED:
            raise serializers.ValidationError("Account is not approved.")

        otp_obj = (
            LoginOTP.objects.filter(user=user, code=otp_code, is_used=False)
            .order_by("-created_at")
            .first()
        )
        if not otp_obj or not otp_obj.is_valid():
            raise serializers.ValidationError("Invalid or expired OTP.")

        otp_obj.is_used = True
        otp_obj.save(update_fields=["is_used"])

        return issue_jwt_tokens_for_user(user)


# Return logged-in user's profile details
class UserProfileSerializer(serializers.ModelSerializer):
    institution_id = serializers.IntegerField(source="institution.id", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "role",
            "approval_status",
            "institution_id",
        )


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


#parent-child link ..
# Formats a link record cleanly for API responses
class ParentStudentLinkSerializer(serializers.ModelSerializer):
    parent_username = serializers.CharField(source="parent.username", read_only=True)  # Gets the parent's username
    student_username = serializers.CharField(source="student.username", read_only=True)  # Gets the student's username

    class Meta:
        model = ParentStudentLink  # Connected database table
        fields = [
            "id",
            "parent",
            "parent_username",
            "student",
            "student_username",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]  # Set automatically by the system, not by the user


# Validates input when creating a new parent-student link
class CreateParentStudentLinkSerializer(serializers.Serializer):
    parent_id = serializers.IntegerField()   # ID of the parent user
    student_id = serializers.IntegerField()  # ID of the student user

    def validate(self, attrs):
        # Find the parent and student users from the database by ID
        parent = User.objects.filter(id=attrs["parent_id"]).first()
        student = User.objects.filter(id=attrs["student_id"]).first()

        # Make sure the parent exists and actually has the PARENT role
        if not parent or parent.role != User.Role.PARENT:
            raise serializers.ValidationError(
                {"parent_id": "Valid user with PARENT role is required."}
            )

        # Make sure the student exists and actually has the STUDENT role
        if not student or student.role != User.Role.STUDENT:
            raise serializers.ValidationError(
                {"student_id": "Valid user with STUDENT role is required."}
            )

        # Prevent creating the exact same link twice
        if ParentStudentLink.objects.filter(parent=parent, student=student).exists():
            raise serializers.ValidationError(
                "This parent is already linked to this student."
            )

        # Save the verified user objects for create() to use
        attrs["parent"] = parent
        attrs["student"] = student
        return attrs

    def create(self, validated_data):
        # Create and save the new link row in ParentStudentLink
        return ParentStudentLink.objects.create(
            parent=validated_data["parent"],
            student=validated_data["student"],
        )