from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    AdminUserApprovalView,
    LoginView,
    LogoutView,
    MeView,
    RegisterView,
)

# Auth and account management endpoints
urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", MeView.as_view(), name="me"),
    path(
        "users/<int:user_id>/approve/",
        AdminUserApprovalView.as_view(),
        name="admin_user_approve",
    ),
]