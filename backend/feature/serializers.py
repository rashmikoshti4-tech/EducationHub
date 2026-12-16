from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import (
    AttendanceRecord,
    FeeRecord,
    LeaveRequest,
    MarksRecord,
    NoticeItem,
)

User = get_user_model()


class AttendanceRecordSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    marked_by_name = serializers.SerializerMethodField()

    class Meta:
        model = AttendanceRecord
        fields = [
            "id",
            "student",
            "student_name",
            "marked_by",
            "marked_by_name",
            "date",
            "subject",
            "status",
            "remarks",
            "created_at",
        ]
        read_only_fields = ["marked_by", "created_at"]

    def get_student_name(self, obj):
        full_name = obj.student.get_full_name()
        return full_name or getattr(obj.student, "username", str(obj.student))

    def get_marked_by_name(self, obj):
        if not obj.marked_by:
            return None
        full_name = obj.marked_by.get_full_name()
        return full_name or getattr(obj.marked_by, "username", str(obj.marked_by))


class MarksRecordSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    entered_by_name = serializers.SerializerMethodField()
    percentage = serializers.SerializerMethodField()
    grade_point = serializers.SerializerMethodField()
    letter_grade = serializers.SerializerMethodField()

    class Meta:
        model = MarksRecord
        fields = [
            "id",
            "student",
            "student_name",
            "entered_by",
            "entered_by_name",
            "subject",
            "exam_name",
            "marks_obtained",
            "total_marks",
            "percentage",
            "grade_point",
            "letter_grade",
            "published",
            "created_at",
        ]
        read_only_fields = ["entered_by", "created_at"]

    def get_student_name(self, obj):
        full_name = obj.student.get_full_name()
        return full_name or getattr(obj.student, "username", str(obj.student))

    def get_entered_by_name(self, obj):
        if not obj.entered_by:
            return None
        full_name = obj.entered_by.get_full_name()
        return full_name or getattr(obj.entered_by, "username", str(obj.entered_by))

    def _pct(self, obj):
        total = float(obj.total_marks or 0)
        if total <= 0:
            return 0.0
        return round((float(obj.marks_obtained or 0) / total) * 100, 2)

    def get_percentage(self, obj):
        return self._pct(obj)

    def get_grade_point(self, obj):
        pct = self._pct(obj)
        return round(min(10.0, pct / 10.0), 2)

    def get_letter_grade(self, obj):
        pct = self._pct(obj)
        if pct >= 90:
            return "A+"
        if pct >= 80:
            return "A"
        if pct >= 70:
            return "B+"
        if pct >= 60:
            return "B"
        if pct >= 50:
            return "C"
        if pct >= 35:
            return "D"
        return "F"


class NoticeItemSerializer(serializers.ModelSerializer):
    posted_by_name = serializers.SerializerMethodField()

    class Meta:
        model = NoticeItem
        fields = [
            "id",
            "title",
            "message",
            "target_audience",
            "is_selected",
            "posted_by",
            "posted_by_name",
            "created_at",
        ]
        read_only_fields = ["posted_by", "created_at"]

    def get_posted_by_name(self, obj):
        if not obj.posted_by:
            return None
        full_name = obj.posted_by.get_full_name()
        return full_name or getattr(obj.posted_by, "username", str(obj.posted_by))


class LeaveRequestSerializer(serializers.ModelSerializer):
    applicant_name = serializers.SerializerMethodField()

    class Meta:
        model = LeaveRequest
        fields = [
            "id",
            "applicant",
            "applicant_name",
            "reason",
            "start_date",
            "end_date",
            "status",
            "created_at",
        ]
        read_only_fields = ["applicant", "created_at"]

    def get_applicant_name(self, obj):
        full_name = obj.applicant.get_full_name()
        return full_name or getattr(obj.applicant, "username", str(obj.applicant))


class FeeRecordSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = FeeRecord
        fields = [
            "id",
            "student",
            "student_name",
            "title",
            "amount",
            "due_date",
            "status",
            "created_at",
        ]
        read_only_fields = ["created_at"]

    def get_student_name(self, obj):
        full_name = obj.student.get_full_name()
        return full_name or getattr(obj.student, "username", str(obj.student))