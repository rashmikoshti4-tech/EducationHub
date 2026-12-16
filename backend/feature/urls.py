from django.urls import path

from .views import (
    AttendanceListCreateView,
    FeeListCreateView,
    LeaveApproveView,
    LeaveListCreateView,
    MarksheetPdfView,
    MarksListCreateView,
    NoticeListCreateView,
    NoticeSelectAllView,
    NoticeToggleTickView,
    PrivateMarksListView,
    StudentSgpaCgpaView,
)

urlpatterns = [
    path(
        "attendance/",
        AttendanceListCreateView.as_view(),
        name="attendance-list-create",
    ),
    path("marks/", MarksListCreateView.as_view(), name="marks-list-create"),
    path(
        "marks/private/",
        PrivateMarksListView.as_view(),
        name="marks-private",
    ),
    path(
        "marks/student/<int:student_id>/gpa/",
        StudentSgpaCgpaView.as_view(),
        name="marks-student-gpa",
    ),
    path(
        "marks/student/<int:student_id>/pdf/",
        MarksheetPdfView.as_view(),
        name="marks-student-pdf",
    ),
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
]