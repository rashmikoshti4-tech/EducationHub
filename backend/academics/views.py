from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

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
from .permissions import IsSameInstitutionAndAdminOrReadOnly
from .serializers import (
    BatchSerializer,
    DepartmentSerializer,
    DivisionSerializer,
    FacultyAssignmentSerializer,
    SemesterSerializer,
    StandardSerializer,
    SubjectSerializer,
    TimetableSlotSerializer,
)


class BaseInstitutionViewSet(viewsets.ModelViewSet):
    # Only logged-in users can access, and only ADMIN can create/edit/delete
    permission_classes = [IsAuthenticated, IsSameInstitutionAndAdminOrReadOnly]


class StandardViewSet(BaseInstitutionViewSet):
    serializer_class = StandardSerializer

    def get_queryset(self):
        # Limit data to the user's own institution (prevents cross-institution access)
        qs = Standard.objects.select_related("institution")
        user = self.request.user
        if not user.is_superuser and getattr(user, "institution_id", None):
            qs = qs.filter(institution_id=user.institution_id)

        # Optional query filters: ?institution=1&stream=SCIENCE
        inst_id = self.request.query_params.get("institution")
        stream = self.request.query_params.get("stream")
        if inst_id:
            qs = qs.filter(institution_id=inst_id)
        if stream:
            qs = qs.filter(stream=stream.upper())
        return qs


class DivisionViewSet(BaseInstitutionViewSet):
    serializer_class = DivisionSerializer

    def get_queryset(self):
        qs = Division.objects.select_related("standard", "standard__institution", "class_teacher")
        user = self.request.user
        if not user.is_superuser and getattr(user, "institution_id", None):
            qs = qs.filter(standard__institution_id=user.institution_id)

        # Optional query filter: ?standard=2
        standard_id = self.request.query_params.get("standard")
        if standard_id:
            qs = qs.filter(standard_id=standard_id)
        return qs


class DepartmentViewSet(BaseInstitutionViewSet):
    serializer_class = DepartmentSerializer

    def get_queryset(self):
        qs = Department.objects.select_related("institution")
        user = self.request.user
        if not user.is_superuser and getattr(user, "institution_id", None):
            qs = qs.filter(institution_id=user.institution_id)

        # Optional query filter: ?institution=1
        inst_id = self.request.query_params.get("institution")
        if inst_id:
            qs = qs.filter(institution_id=inst_id)
        return qs


class SemesterViewSet(BaseInstitutionViewSet):
    serializer_class = SemesterSerializer

    def get_queryset(self):
        qs = Semester.objects.select_related("department", "department__institution")
        user = self.request.user
        if not user.is_superuser and getattr(user, "institution_id", None):
            qs = qs.filter(department__institution_id=user.institution_id)

        # Optional query filters: ?department=3&number=2
        dept_id = self.request.query_params.get("department")
        number = self.request.query_params.get("number")
        if dept_id:
            qs = qs.filter(department_id=dept_id)
        if number:
            qs = qs.filter(number=number)
        return qs


class BatchViewSet(BaseInstitutionViewSet):
    serializer_class = BatchSerializer

    def get_queryset(self):
        qs = Batch.objects.select_related("semester", "semester__department")
        user = self.request.user
        if not user.is_superuser and getattr(user, "institution_id", None):
            qs = qs.filter(semester__department__institution_id=user.institution_id)

        # Optional query filter: ?semester=4
        semester_id = self.request.query_params.get("semester")
        if semester_id:
            qs = qs.filter(semester_id=semester_id)
        return qs


class SubjectViewSet(BaseInstitutionViewSet):
    serializer_class = SubjectSerializer

    def get_queryset(self):
        qs = Subject.objects.select_related("institution", "standard", "semester")
        user = self.request.user
        if not user.is_superuser and getattr(user, "institution_id", None):
            qs = qs.filter(institution_id=user.institution_id)

        # Optional query filters: ?standard=1&semester=2
        standard_id = self.request.query_params.get("standard")
        semester_id = self.request.query_params.get("semester")
        if standard_id:
            qs = qs.filter(standard_id=standard_id)
        if semester_id:
            qs = qs.filter(semester_id=semester_id)
        return qs


class FacultyAssignmentViewSet(BaseInstitutionViewSet):
    serializer_class = FacultyAssignmentSerializer

    def get_queryset(self):
        qs = FacultyAssignment.objects.select_related(
            "subject", "subject__institution", "faculty", "division", "batch"
        )
        user = self.request.user
        if not user.is_superuser and getattr(user, "institution_id", None):
            qs = qs.filter(subject__institution_id=user.institution_id)

        # Optional query filters: ?faculty=5&division=2&batch=3
        faculty_id = self.request.query_params.get("faculty")
        division_id = self.request.query_params.get("division")
        batch_id = self.request.query_params.get("batch")
        if faculty_id:
            qs = qs.filter(faculty_id=faculty_id)
        if division_id:
            qs = qs.filter(division_id=division_id)
        if batch_id:
            qs = qs.filter(batch_id=batch_id)
        return qs


class TimetableSlotViewSet(BaseInstitutionViewSet):
    serializer_class = TimetableSlotSerializer

    def get_queryset(self):
        qs = TimetableSlot.objects.select_related(
            "assignment",
            "assignment__subject",
            "assignment__subject__institution",
            "assignment__faculty",
            "assignment__division",
            "assignment__batch",
            "substitute_faculty",
        )

        user = self.request.user
        if not user.is_superuser and getattr(user, "institution_id", None):
            qs = qs.filter(assignment__subject__institution_id=user.institution_id)

        # Optional query filters: ?day=MON&division=2&batch=3&faculty=5
        day = self.request.query_params.get("day")
        division_id = self.request.query_params.get("division")
        batch_id = self.request.query_params.get("batch")
        faculty_id = self.request.query_params.get("faculty")

        if day:
            qs = qs.filter(day_of_week=day.upper())
        if division_id:
            qs = qs.filter(assignment__division_id=division_id)
        if batch_id:
            qs = qs.filter(assignment__batch_id=batch_id)
        if faculty_id:
            qs = qs.filter(assignment__faculty_id=faculty_id)
        return qs
        