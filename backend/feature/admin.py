from django.contrib import admin

from .models import AttendanceRecord


@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "date", "subject", "status", "marked_by", "created_at")
    list_filter = ("status", "date", "subject")
    search_fields = ("student__username", "student__first_name", "student__last_name", "subject")