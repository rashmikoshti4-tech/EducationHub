from django.contrib import admin

from .models import (
    Assignment,
    AssignmentSubmission,
    AttendanceRecord,
    AuditLog,
    FeeRecord,
    HelpdeskTicket,
    HostelAllocation,
    LeaveRequest,
    MarksRecord,
    NoticeItem,
    StudyMaterial,
)


@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "date", "subject", "status", "marked_by", "created_at")
    list_filter = ("status", "date", "subject")
    search_fields = ("student__username", "student__first_name", "student__last_name", "subject")


@admin.register(MarksRecord)
class MarksRecordAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "subject", "exam_name", "marks_obtained", "total_marks", "entered_by")
    list_filter = ("subject", "exam_name")
    search_fields = ("student__username", "subject", "exam_name")


@admin.register(NoticeItem)
class NoticeItemAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "target_audience", "is_selected", "posted_by", "created_at")
    list_filter = ("target_audience", "is_selected")
    search_fields = ("title", "message")


@admin.register(LeaveRequest)
class LeaveRequestAdmin(admin.ModelAdmin):
    list_display = ("id", "applicant", "start_date", "end_date", "status", "approved_by", "created_at")
    list_filter = ("status", "start_date")
    search_fields = ("applicant__username", "reason")


@admin.register(FeeRecord)
class FeeRecordAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "title", "amount", "status", "receipt_number", "transaction_id", "paid_at")
    list_filter = ("status",)
    search_fields = ("student__username", "title", "receipt_number", "transaction_id")


@admin.register(StudyMaterial)
class StudyMaterialAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "subject", "uploaded_by", "created_at")
    list_filter = ("subject",)
    search_fields = ("title", "subject")


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "subject", "due_date", "created_by", "created_at")
    list_filter = ("subject", "due_date")
    search_fields = ("title", "subject")


@admin.register(AssignmentSubmission)
class AssignmentSubmissionAdmin(admin.ModelAdmin):
    list_display = ("id", "assignment", "student", "marks_awarded", "submitted_at")
    list_filter = ("assignment",)
    search_fields = ("assignment__title", "student__username")


@admin.register(HostelAllocation)
class HostelAllocationAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "block_name", "room_number", "allocated_at")
    list_filter = ("block_name",)
    search_fields = ("student__username", "block_name", "room_number")


@admin.register(HelpdeskTicket)
class HelpdeskTicketAdmin(admin.ModelAdmin):
    list_display = ("id", "subject", "status", "created_by", "created_at")
    list_filter = ("status",)
    search_fields = ("subject", "description", "created_by__username")


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("id", "actor", "action", "entity_type", "entity_id", "created_at")
    list_filter = ("action", "entity_type")
    search_fields = ("actor__username", "action", "entity_type", "entity_id", "details")
    