from django.urls import path

from .views import (
    AttendanceListCreateView,
    ChatbotView,
    EarlyWarningView,
    FeeListCreateView,
    LeaveApproveView,
    LeaveListCreateView,
    MarksListCreateView,
    NoticeListCreateView,
    NoticeSelectAllView,
    NoticeToggleTickView,
    QuizGeneratorView,
)

urlpatterns = [
    path(
        "attendance/",
        AttendanceListCreateView.as_view(),
        name="attendance-list-create",
    ),
    path("marks/", MarksListCreateView.as_view(), name="marks-list-create"),
    path("notices/", NoticeListCreateView.as_view(), name="notices-list-create"),
    path(
        "notices/select-all/",
        NoticeSelectAllView.as_view(),
        name="notices-select-all",
    ),
    path(
        "notices/<int:pk>/tick/",
        NoticeToggleTickView.as_view(),
        name="notices-toggle-tick",
    ),
    path("leaves/", LeaveListCreateView.as_view(), name="leaves-list-create"),
    path(
        "leaves/<int:pk>/approve/",
        LeaveApproveView.as_view(),
        name="leaves-approve",
    ),
    path("fees/", FeeListCreateView.as_view(), name="fees-list-create"),
    path("early-warning/", EarlyWarningView.as_view(), name="early-warning"),
    path("chatbot/", ChatbotView.as_view(), name="chatbot"),
    path("quiz/generate/", QuizGeneratorView.as_view(), name="quiz-generate"),
]