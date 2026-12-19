from datetime import timedelta
import random

from django.conf import settings
from django.contrib.auth import authenticate
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Institution, LoginOTP, ParentStudentLink, User


def issue_jwt_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    linked_student_ids = list(
        ParentStudentLink.objects.filter(parent=user).values_list(
            "student__student_id", flat=True
        )
    )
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
            "student_id": user.student_id,
            "linked_student_ids": linked_student_ids,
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

    institution = serializers.PrimaryKeyRelatedField(
        queryset=Institution.objects.all(),
        required=False,
        allow_null=True,
    )
    student_id = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    linked_student_id = serializers.CharField(
        write_only=True, required=False, allow_blank=True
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
            "student_id",
            "linked_student_id",
            "approval_status",
        ]
        read_only_fields = ["id", "approval_status"]

    def validate(self, attrs):
        role = attrs.get("role", User.Role.STUDENT)
        student_id = (attrs.get("student_id") or "").strip()
        linked_student_id = (attrs.get("linked_student_id") or "").strip()

        if role == User.Role.STUDENT:
            if not student_id:
                raise serializers.ValidationError(
                    {"student_id": "Student ID is required for students."}
                )
            if User.objects.filter(student_id__iexact=student_id).exists():
                raise serializers.ValidationError(
                    {"student_id": "This Student ID is already in use."}
                )
            attrs["student_id"] = student_id
        else:
            attrs["student_id"] = None

        if role == User.Role.PARENT:
            if not linked_student_id:
                raise serializers.ValidationError(
                    {"linked_student_id": "Linked Student ID is required for parents."}
                )
            student = User.objects.filter(
                role=User.Role.STUDENT,
                student_id__iexact=linked_student_id,
            ).first()
            if not student:
                raise serializers.ValidationError(
                    {"linked_student_id": "No student found with this Student ID."}
                )
            attrs["_linked_student"] = student

        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        linked_student = validated_data.pop("_linked_student", None)
        validated_data.pop("linked_student_id", None)
        validated_data["approval_status"] = User.ApprovalStatus.PENDING_APPROVAL

        user = User.objects.create_user(password=password, **validated_data)
        if linked_student and user.role == User.Role.PARENT:
            ParentStudentLink.objects.get_or_create(parent=user, student=linked_student)
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    identifier = serializers.CharField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)
    student_id = serializers.CharField(required=False, allow_blank=True)
    linked_student_id = serializers.CharField(required=False, allow_blank=True)
    portal = serializers.ChoiceField(
        choices=["NORMAL", "ADMIN"], required=False, default="NORMAL"
    )

    def validate(self, attrs):
        portal = attrs.get("portal", "NORMAL")
        username_in = (attrs.get("username") or "").strip()
        email_in = (attrs.get("email") or "").strip().lower()
        identifier_in = (attrs.get("identifier") or "").strip()
        password = attrs.get("password")
        student_id_in = (attrs.get("student_id") or "").strip()
        linked_student_id_in = (attrs.get("linked_student_id") or "").strip()

        raw_identifier = identifier_in or email_in or username_in
        if not raw_identifier:
            raise serializers.ValidationError("Username or email is required.")

        if "@" in raw_identifier:
            user_obj = User.objects.filter(email__iexact=raw_identifier).first()
        else:
            user_obj = User.objects.filter(username__iexact=raw_identifier).first()

        if not user_obj:
            raise serializers.ValidationError("Invalid credentials.")

        if portal == "ADMIN":
            if user_obj.role != User.Role.ADMIN:
                raise serializers.ValidationError("Admin portal is for administrators only.")
            if not username_in or not email_in:
                raise serializers.ValidationError(
                    "Username, email, and password are required."
                )
            if (
                user_obj.username.lower() != username_in.lower()
                or (user_obj.email or "").lower() != email_in
            ):
                raise serializers.ValidationError(
                    "Username or email does not match admin account."
                )
        elif user_obj.role == User.Role.ADMIN:
            raise serializers.ValidationError(
                "Please use the dedicated /admin-login portal."
            )

        user = authenticate(
            request=self.context.get("request"),
            username=user_obj.username,
            password=password,
        )
        if not user:
            raise serializers.ValidationError("Invalid credentials.")

        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        if user.approval_status == User.ApprovalStatus.PENDING_APPROVAL:
            raise serializers.ValidationError("Your account is pending admin approval.")

        if user.approval_status == User.ApprovalStatus.REJECTED:
            raise serializers.ValidationError("Your account registration was rejected.")

        if user.role == User.Role.STUDENT:
            if not student_id_in:
                raise serializers.ValidationError({"student_id": "Student ID is required."})
            if (user.student_id or "").lower() != student_id_in.lower():
                raise serializers.ValidationError({"student_id": "Student ID does not match."})
            return issue_jwt_tokens_for_user(user)

        if user.role == User.Role.PARENT:
            if not linked_student_id_in:
                raise serializers.ValidationError(
                    {"linked_student_id": "Linked Student ID is required."}
                )
            is_linked = ParentStudentLink.objects.filter(
                parent=user,
                student__student_id__iexact=linked_student_id_in,
            ).exists()
            if not is_linked:
                raise serializers.ValidationError(
                    {"linked_student_id": "Parent is not linked to this Student ID."}
                )
            return issue_jwt_tokens_for_user(user)

        # Admin and Faculty require 2FA OTP before issuing JWT tokens
        send_2fa_otp(user)
        return {
            "otp_required": True,
            "message": "2FA OTP sent. Please verify OTP to receive JWT tokens.",
            "username": user.username,
        }


class Verify2FASerializer(serializers.Serializer):
    username = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    identifier = serializers.CharField(required=False, allow_blank=True)
    otp = serializers.CharField(max_length=6, min_length=6)

    def validate(self, attrs):
        raw_identifier = (
            attrs.get("identifier")
            or attrs.get("username")
            or attrs.get("email")
            or ""
        ).strip()
        otp_code = attrs.get("otp")

        if not raw_identifier:
            raise serializers.ValidationError("Username or email is required.")

        if "@" in raw_identifier:
            user = User.objects.filter(email__iexact=raw_identifier).first()
        else:
            user = User.objects.filter(username__iexact=raw_identifier).first()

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
            "student_id",
        )


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()

    def save(self, **kwargs):
        try:
            token = RefreshToken(self.validated_data["refresh"])
            token.blacklist()
        except Exception:
            raise serializers.ValidationError({"refresh": "Invalid or expired token."})


class AdminUserApprovalSerializer(serializers.Serializer):
    approval_status = serializers.ChoiceField(choices=["APPROVED", "REJECTED"])


class ParentStudentLinkSerializer(serializers.ModelSerializer):
    parent_username = serializers.CharField(source="parent.username", read_only=True)
    student_username = serializers.CharField(source="student.username", read_only=True)
    student_code = serializers.CharField(source="student.student_id", read_only=True)

    class Meta:
        model = ParentStudentLink
        fields = [
            "id",
            "parent",
            "parent_username",
            "student",
            "student_username",
            "student_code",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class CreateParentStudentLinkSerializer(serializers.Serializer):
    parent_id = serializers.IntegerField()
    student_id = serializers.IntegerField()

    def validate(self, attrs):
        parent = User.objects.filter(id=attrs["parent_id"]).first()
        student = User.objects.filter(id=attrs["student_id"]).first()

        if not parent or parent.role != User.Role.PARENT:
            raise serializers.ValidationError(
                {"parent_id": "Valid user with PARENT role is required."}
            )
        if not student or student.role != User.Role.STUDENT:
            raise serializers.ValidationError(
                {"student_id": "Valid user with STUDENT role is required."}
            )
        if ParentStudentLink.objects.filter(parent=parent, student=student).exists():
            raise serializers.ValidationError(
                "This parent is already linked to this student."
            )

        attrs["parent"] = parent
        attrs["student"] = student
        return attrs

    def create(self, validated_data):
        return ParentStudentLink.objects.create(
            parent=validated_data["parent"],
            student=validated_data["student"],
        )