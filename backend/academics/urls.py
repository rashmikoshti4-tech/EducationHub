from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    BatchViewSet,
    DepartmentViewSet,
    DivisionViewSet,
    FacultyAssignmentViewSet,
    SemesterViewSet,
    StandardViewSet,
    SubjectViewSet,
    TimetableSlotViewSet,
)

# Register all academics endpoints using DRF router
router = DefaultRouter()
router.register("standards", StandardViewSet, basename="standard")
router.register("divisions", DivisionViewSet, basename="division")
router.register("departments", DepartmentViewSet, basename="department")
router.register("semesters", SemesterViewSet, basename="semester")
router.register("batches", BatchViewSet, basename="batch")
router.register("subjects", SubjectViewSet, basename="subject")
router.register("faculty-assignments", FacultyAssignmentViewSet, basename="faculty-assignment")
router.register("timetable", TimetableSlotViewSet, basename="timetable-slot")

urlpatterns = [
    path("", include(router.urls)),
]