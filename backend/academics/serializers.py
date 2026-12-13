from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone
from rest_framework import serializers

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


class CleanModelSerializer(serializers.ModelSerializer):
    """Model ni clean() validation ne DRF ValidationError ma convert kare chhe."""

    def validate(self, attrs):
        instance = self.instance or self.Meta.model()
        for attr, value in attrs.items():
            setattr(instance, attr, value)

        request = self.context.get("request")
        if request and request.user and request.user.is_authenticated:
            if hasattr(instance, "institution_id") and not getattr(instance, "institution_id", None):
                user_inst_id = getattr(request.user, "institution_id", None)
                if user_inst_id and not request.user.is_superuser:
                    instance.institution_id = user_inst_id

        try:
            instance.clean()
        except DjangoValidationError as exc:
            if hasattr(exc, "message_dict"):
                raise serializers.ValidationError(exc.message_dict)
            raise serializers.ValidationError(exc.messages)

        return attrs


class StandardSerializer(CleanModelSerializer):
    stream_display = serializers.CharField(source="get_stream_display", read_only=True)

    class Meta:
        model = Standard
        fields = ["id", "institution", "number", "name", "stream", "stream_display"]


class DivisionSerializer(CleanModelSerializer):
    standard_name = serializers.CharField(source="standard.__str__", read_only=True)

    class Meta:
        model = Division
        fields = ["id", "standard", "standard_name", "name", "class_teacher"]


class DepartmentSerializer(CleanModelSerializer):
    class Meta:
        model = Department
        fields = ["id", "institution", "code", "name"]


class SemesterSerializer(CleanModelSerializer):
    department_code = serializers.CharField(source="department.code", read_only=True)

    class Meta:
        model = Semester
        fields = ["id", "department", "department_code", "number", "academic_year"]


class BatchSerializer(CleanModelSerializer):
    semester_label = serializers.CharField(source="semester.__str__", read_only=True)

    class Meta:
        model = Batch
        fields = ["id", "semester", "semester_label", "name", "capacity"]


class SubjectSerializer(CleanModelSerializer):
    class Meta:
        model = Subject
        fields = ["id", "institution", "code", "name", "standard", "semester"]


class FacultyAssignmentSerializer(CleanModelSerializer):
    subject_name = serializers.CharField(source="subject.name", read_only=True)
    faculty_name = serializers.CharField(source="faculty.__str__", read_only=True)

    class Meta:
        model = FacultyAssignment
        fields = [
            "id",
            "subject",
            "subject_name",
            "faculty",
            "faculty_name",
            "division",
            "batch",
        ]


class TimetableSlotSerializer(CleanModelSerializer):
    day_display = serializers.CharField(source="get_day_of_week_display", read_only=True)
    effective_faculty_id = serializers.SerializerMethodField()
    effective_faculty_name = serializers.SerializerMethodField()

    class Meta:
        model = TimetableSlot
        fields = [
            "id",
            "assignment",
            "day_of_week",
            "day_display",
            "start_time",
            "end_time",
            "room_or_lab",
            "substitute_faculty",
            "substitute_date",
            "substitute_reason",
            "effective_faculty_id",
            "effective_faculty_name",
        ]

    def _get_effective_user(self, obj):
        request = self.context.get("request")
        date_str = request.query_params.get("date") if request else None
        check_date = None
        if date_str:
            try:
                check_date = timezone.datetime.fromisoformat(date_str).date()
            except ValueError:
                check_date = None
        return obj.effective_faculty(check_date=check_date)

    def get_effective_faculty_id(self, obj):
        faculty = self._get_effective_user(obj)
        return faculty.id if faculty else None

    def get_effective_faculty_name(self, obj):
        faculty = self._get_effective_user(obj)
        return str(faculty) if faculty else None