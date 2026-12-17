# create your views here.
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import ParentStudentLink, User
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import User
from admissions.models import AdmissionBooking


from .serializers import (
    AdminUserApprovalSerializer,
    LoginSerializer,
    LogoutSerializer,
    RegisterSerializer,
    UserProfileSerializer,
    Verify2FASerializer,
    CreateParentStudentLinkSerializer,
    ParentStudentLinkSerializer,
)

User = get_user_model()

class Verify2FAView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = Verify2FASerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)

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
# List users waiting for admin approval
class PendingUsersListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if getattr(request.user, "role", None) != "ADMIN" and not request.user.is_staff:
            return Response(
                {"detail": "Only admin users can view pending accounts."},
                status=status.HTTP_403_FORBIDDEN,
            )

        pending_users = User.objects.filter(
            approval_status=User.ApprovalStatus.PENDING_APPROVAL
        ).order_by("-date_joined")

        data = [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "role": u.role,
                "approval_status": u.approval_status,
                "institution_id": u.institution_id,
            }
            for u in pending_users
        ]
        return Response(data, status=status.HTTP_200_OK)

class ParentStudentLinkListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        queryset = ParentStudentLink.objects.select_related("parent", "student").order_by("-created_at")

        # Admin/Faculty see all links; Parent/Student see only their own links
        if user.role in [User.Role.ADMIN, User.Role.FACULTY] or user.is_staff:
            parent_id = request.query_params.get("parent_id")
            student_id = request.query_params.get("student_id")
            if parent_id:
                queryset = queryset.filter(parent_id=parent_id)
            if student_id:
                queryset = queryset.filter(student_id=student_id)
        elif user.role == User.Role.PARENT:
            queryset = queryset.filter(parent=user)
        elif user.role == User.Role.STUDENT:
            queryset = queryset.filter(student=user)
        else:
            return Response({"detail": "Forbidden."}, status=status.HTTP_403_FORBIDDEN)

        return Response(ParentStudentLinkSerializer(queryset, many=True).data, status=status.HTTP_200_OK)

    def post(self, request):
        # Only Admin or Faculty can create a link
        if not (request.user.role in [User.Role.ADMIN, User.Role.FACULTY] or request.user.is_staff):
            return Response(
                {"detail": "Only admin or faculty can create parent-student links."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = CreateParentStudentLinkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        link = serializer.save()
        return Response(ParentStudentLinkSerializer(link).data, status=status.HTTP_201_CREATED)


class ParentStudentLinkDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, link_id):
        # Only Admin or Faculty can delete a link
        if not (request.user.role in [User.Role.ADMIN, User.Role.FACULTY] or request.user.is_staff):
            return Response(
                {"detail": "Only admin or faculty can delete parent-student links."},
                status=status.HTTP_403_FORBIDDEN,
            )

        link = ParentStudentLink.objects.filter(id=link_id).first()
        if not link:
            return Response({"detail": "Link not found."}, status=status.HTTP_404_NOT_FOUND)

        link.delete()
        return Response({"detail": "Parent-student link deleted."}, status=status.HTTP_200_OK)

class PendingUserListView(APIView):
    """GET /api/accounts/pending/?role=STUDENT"""
    permission_classes = [AllowAny]

    def get(self, request):
        role = request.query_params.get("role", "").strip().upper()
        queryset = User.objects.filter(approval_status=User.ApprovalStatus.PENDING_APPROVAL)
        if role in [User.Role.STUDENT, User.Role.PARENT, User.Role.FACULTY]:
            queryset = queryset.filter(role=role)

        data = [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "role": u.role,
                "approval_status": u.approval_status,
                "institution": u.institution.name if u.institution else None,
            }
            for u in queryset
        ]
        return Response(data, status=status.HTTP_200_OK)


# 2. Approve / Reject User
class UserApprovalDecisionView(APIView):
    """POST /api/accounts/users/<int:user_id>/decision/"""
    permission_classes = [AllowAny]

    def post(self, request, user_id):
        action = request.data.get("action", "").strip().lower()
        if action not in ["approve", "reject"]:
            return Response(
                {"detail": "action 'approve' athva 'reject' hovu joia."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(id=user_id).first()
        if not user:
            return Response({"detail": "User malyo nathi."}, status=status.HTTP_404_NOT_FOUND)

        if action == "approve":
            user.approval_status = User.ApprovalStatus.APPROVED
        else:
            user.approval_status = User.ApprovalStatus.REJECTED

        user.save()
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "role": user.role,
                "approval_status": user.approval_status,
            },
            status=status.HTTP_200_OK,
        )
from admissions.models import AdmissionBooking

class AdminPendingSummaryView(APIView):
    """GET /api/accounts/pending-summary/"""
    permission_classes = [AllowAny]

    def get(self, request):
        admissions_count = AdmissionBooking.objects.filter(status="Pending").count()
        pending_users = User.objects.filter(
            approval_status=User.ApprovalStatus.PENDING_APPROVAL
        )

        students_count = pending_users.filter(role=User.Role.STUDENT).count()
        parents_count = pending_users.filter(role=User.Role.PARENT).count()
        faculty_count = pending_users.filter(role=User.Role.FACULTY).count()

        return Response(
            {
                "total_pending": admissions_count + students_count + parents_count + faculty_count,
                "admissions": admissions_count,
                "students": students_count,
                "parents": parents_count,
                "faculty": faculty_count,
            },
            status=status.HTTP_200_OK,
        )