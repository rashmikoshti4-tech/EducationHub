from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import PendingUserListView, UserApprovalDecisionView
from .views import (
    AdminUserApprovalView,
    LoginView,
    LogoutView,
    MeView,
    PendingUsersListView,
    RegisterView,
    Verify2FAView,
    ParentStudentLinkDeleteView,
    ParentStudentLinkListCreateView,
    AdminPendingSummaryView,
    PendingUserListView,
    UserApprovalDecisionView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("2fa/verify/", Verify2FAView.as_view(), name="verify_2fa"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", MeView.as_view(), name="me"),
    path("users/pending/", PendingUsersListView.as_view(), name="pending_users_list"),
    path(
        "users/<int:user_id>/approve/",
        AdminUserApprovalView.as_view(),
        name="admin_user_approve",
    ),
    # GET: list links | POST: create link (admin/faculty)
    path("parent-student-links/", ParentStudentLinkListCreateView.as_view(), name="parent-student-links"),
    # DELETE: remove link by ID (admin/faculty)
    path("parent-student-links/<int:link_id>/", ParentStudentLinkDeleteView.as_view(), name="parent-student-link-delete"),
    path("pending/", PendingUserListView.as_view(), name="pending-users"),
    path("users/<int:user_id>/decision/", UserApprovalDecisionView.as_view(), name="user-approval-decision"),
    path("pending-summary/", AdminPendingSummaryView.as_view(), name="admin-pending-summary"),

]