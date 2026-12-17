
from django.urls import path

from .views import (
    AssignmentGradeView,
    AssignmentListCreateView,
    AssignmentSubmitView,
    AttendanceListCreateView,
    AuditLogListView,
    ChatbotView,
    DigitalQrIdView,
    EarlyWarningView,
    FeeListCreateView,
    FeePayWebhookView,
    FeeReceiptPdfView,
    HelpdeskTicketListCreateView,
    HelpdeskTicketUpdateView,
    HostelAllocationListCreateView,
    LeaveApproveView,
    LeaveListCreateView,
    MarksheetPdfView,
    MarksListCreateView,
    MarksPublishView,
    NoticeListCreateView,
    NoticeSelectAllView,
    NoticeToggleTickView,
    PrivateMarksListView,
    QuizGeneratorView,
    StudentSgpaCgpaView,
    StudyMaterialAccessView,
    StudyMaterialListCreateView,
    StudyMaterialSignedUrlView,
)

urlpatterns = [
    path("attendance/", AttendanceListCreateView.as_view(), name="attendance-list-create"),

    path("marks/", MarksListCreateView.as_view(), name="marks-list-create"),
    path("marks/private/", PrivateMarksListView.as_view(), name="marks-private"),
    path("marks/student/<int:student_id>/gpa/", StudentSgpaCgpaView.as_view(), name="marks-student-gpa"),
    path("marks/student/<int:student_id>/pdf/", MarksheetPdfView.as_view(), name="marks-student-pdf"),
    path("marks/<int:pk>/publish/", MarksPublishView.as_view(), name="marks-publish"),

    path("materials/", StudyMaterialListCreateView.as_view(), name="materials-list-create"),
    path("materials/<int:pk>/signed-url/", StudyMaterialSignedUrlView.as_view(), name="materials-signed-url"),
    path("materials/access/", StudyMaterialAccessView.as_view(), name="materials-access"),

    path("assignments/", AssignmentListCreateView.as_view(), name="assignments-list-create"),
    path("assignments/<int:pk>/submissions/", AssignmentSubmitView.as_view(), name="assignments-submissions"),
    path("submissions/<int:pk>/grade/", AssignmentGradeView.as_view(), name="submissions-grade"),

    path("notices/", NoticeListCreateView.as_view(), name="notices-list-create"),
    path("notices/select-all/", NoticeSelectAllView.as_view(), name="notices-select-all"),
    path("notices/<int:pk>/tick/", NoticeToggleTickView.as_view(), name="notices-toggle-tick"),

    path("leaves/", LeaveListCreateView.as_view(), name="leaves-list-create"),
    path("leaves/<int:pk>/approve/", LeaveApproveView.as_view(), name="leaves-approve"),

    path("fees/", FeeListCreateView.as_view(), name="fees-list-create"),
    path("fees/<int:pk>/pay-webhook/", FeePayWebhookView.as_view(), name="fees-pay-webhook"),
    path("fees/<int:pk>/receipt-pdf/", FeeReceiptPdfView.as_view(), name="fees-receipt-pdf"),

    path("digital-id/qr/", DigitalQrIdView.as_view(), name="digital-id-qr"),
    path("hostel/", HostelAllocationListCreateView.as_view(), name="hostel-list-create"),
    path("helpdesk/", HelpdeskTicketListCreateView.as_view(), name="helpdesk-list-create"),
    path("helpdesk/<int:pk>/update/", HelpdeskTicketUpdateView.as_view(), name="helpdesk-update"),
    path("audit-logs/", AuditLogListView.as_view(), name="audit-logs-list"),

    path("early-warning/", EarlyWarningView.as_view(), name="early-warning"),
    path("chatbot/", ChatbotView.as_view(), name="chatbot"),
    path("quiz/generate/", QuizGeneratorView.as_view(), name="quiz-generate"),
]
