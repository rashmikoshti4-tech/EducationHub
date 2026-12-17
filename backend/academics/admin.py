
from django.contrib import admin

from .models import (
    Batch,
    Department,
    Division,
    FacultyAssignment,
    Semester,
    Standard,
    Subject,
    TimetableSlot,
)


@admin.register(Standard)
class StandardAdmin(admin.ModelAdmin):
    list_display = ("id", "institution", "number", "name", "stream")
    list_filter = ("institution", "stream", "number")
    search_fields = ("name", "institution__name")


@admin.register(Division)
class DivisionAdmin(admin.ModelAdmin):
    list_display = ("id", "standard", "name", "class_teacher")
    list_filter = ("standard__institution", "standard")
    search_fields = ("name", "standard__name", "class_teacher__username")


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("id", "institution", "code", "name")
    list_filter = ("institution",)
    search_fields = ("code", "name", "institution__name")


@admin.register(Semester)
class SemesterAdmin(admin.ModelAdmin):
    list_display = ("id", "department", "number", "academic_year")
    list_filter = ("department__institution", "department", "academic_year")
    search_fields = ("department__code", "academic_year")


@admin.register(Batch)
class BatchAdmin(admin.ModelAdmin):
    list_display = ("id", "semester", "name", "capacity")
    list_filter = ("semester__department__institution", "semester__department")
    search_fields = ("name", "semester__department__code")


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ("id", "institution", "code", "name", "standard", "semester")
    list_filter = ("institution", "standard", "semester")
    search_fields = ("code", "name", "institution__name")


@admin.register(FacultyAssignment)
class FacultyAssignmentAdmin(admin.ModelAdmin):
    list_display = ("id", "subject", "faculty", "division", "batch")
    list_filter = ("subject__institution", "subject")
    search_fields = ("subject__code", "subject__name", "faculty__username")


@admin.register(TimetableSlot)
class TimetableSlotAdmin(admin.ModelAdmin):
    list_display = (
        "id", "assignment", "day_of_week", "start_time",
        "end_time", "room_or_lab", "substitute_faculty", "substitute_date"
    )
    list_filter = ("day_of_week", "assignment__subject__institution")
    search_fields = (
        "assignment__subject__code", "room_or_lab",
        "substitute_faculty__username"
    )
