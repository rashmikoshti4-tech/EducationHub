#sch and clg mode ...
# Create your models here.
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone


class InstitutionMode:
    SCHOOL = "SCHOOL"
    COLLEGE = "COLLEGE"


class StreamChoices(models.TextChoices):
    NONE = "NONE", "None / General"
    SCIENCE = "SCIENCE", "Science"
    COMMERCE = "COMMERCE", "Commerce"
    ARTS = "ARTS", "Arts"


class DayOfWeek(models.TextChoices):
    MON = "MON", "Monday"
    TUE = "TUE", "Tuesday"
    WED = "WED", "Wednesday"
    THU = "THU", "Thursday"
    FRI = "FRI", "Friday"
    SAT = "SAT", "Saturday"


# ==========================================
# 1. SCHOOL STRUCTURE (Standard -> Division)
# ==========================================
class Standard(models.Model):
    institution = models.ForeignKey(
        "accounts.Institution",
        on_delete=models.CASCADE,
        related_name="standards",
    )
    number = models.PositiveSmallIntegerField()  # 1 to 12
    name = models.CharField(max_length=50)
    stream = models.CharField(
        max_length=20,
        choices=StreamChoices.choices,
        default=StreamChoices.NONE,
    )

    class Meta:
        ordering = ["number", "stream"]
        constraints = [
            models.UniqueConstraint(
                fields=["institution", "number", "stream"],
                name="unique_standard_per_institution_stream",
            )
        ]

    def clean(self):
        if self.institution and getattr(self.institution, "mode", None) != InstitutionMode.SCHOOL:
            raise ValidationError("Standard only belongs to a SCHOOL institution.")
        if not (1 <= self.number <= 12):
            raise ValidationError({"number": "Standard number must be between 1 and 12."})

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        if self.stream != StreamChoices.NONE:
            return f"{self.name} ({self.get_stream_display()})"
        return self.name


class Division(models.Model):
    standard = models.ForeignKey(
        Standard,
        on_delete=models.CASCADE,
        related_name="divisions",
    )
    name = models.CharField(max_length=20)  # A, B, C...
    class_teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="class_teacher_divisions",
    )

    class Meta:
        ordering = ["standard", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["standard", "name"],
                name="unique_division_in_standard",
            )
        ]

    def clean(self):
        if self.standard and getattr(self.standard.institution, "mode", None) != InstitutionMode.SCHOOL:
            raise ValidationError("Division only belongs to a SCHOOL standard.")
        if self.class_teacher and self.standard:
            if getattr(self.class_teacher, "institution_id", None) != self.standard.institution_id:
                raise ValidationError({"class_teacher": "Class teacher must belong to the same institution."})

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.standard} - {self.name}"


# ==========================================
# 2. COLLEGE STRUCTURE (Dept -> Sem -> Batch)
# ==========================================
class Department(models.Model):
    institution = models.ForeignKey(
        "accounts.Institution",
        on_delete=models.CASCADE,
        related_name="departments",
    )
    code = models.CharField(max_length=20)  # BCA, BBA, BSC, BCOM...
    name = models.CharField(max_length=100)

    class Meta:
        ordering = ["code"]
        constraints = [
            models.UniqueConstraint(
                fields=["institution", "code"],
                name="unique_department_code_per_institution",
            )
        ]

    def clean(self):
        if self.institution and getattr(self.institution, "mode", None) != InstitutionMode.COLLEGE:
            raise ValidationError("Department only belongs to a COLLEGE institution.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.code} - {self.name}"


class Semester(models.Model):
    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE,
        related_name="semesters",
    )
    number = models.PositiveSmallIntegerField()  # 1 to 8
    academic_year = models.CharField(max_length=20)

    class Meta:
        ordering = ["department", "number"]
        constraints = [
            models.UniqueConstraint(
                fields=["department", "number", "academic_year"],
                name="unique_semester_per_dept_year",
            )
        ]

    def clean(self):
        if self.department and getattr(self.department.institution, "mode", None) != InstitutionMode.COLLEGE:
            raise ValidationError("Semester only belongs to a COLLEGE department.")
        if not (1 <= self.number <= 8):
            raise ValidationError({"number": "Semester number must be between 1 and 8."})

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.department.code} - Sem {self.number} ({self.academic_year})"


class Batch(models.Model):
    semester = models.ForeignKey(
        Semester,
        on_delete=models.CASCADE,
        related_name="batches",
    )
    name = models.CharField(max_length=30)  # B1, B2...
    capacity = models.PositiveIntegerField(default=60)

    class Meta:
        ordering = ["semester", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["semester", "name"],
                name="unique_batch_in_semester",
            )
        ]

    def clean(self):
        if self.semester and getattr(self.semester.department.institution, "mode", None) != InstitutionMode.COLLEGE:
            raise ValidationError("Batch only belongs to a COLLEGE semester.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.semester} - {self.name}"


# ==========================================
# 3. SUBJECTS & FACULTY ASSIGNMENT
# ==========================================
class Subject(models.Model):
    institution = models.ForeignKey(
        "accounts.Institution",
        on_delete=models.CASCADE,
        related_name="subjects",
    )
    code = models.CharField(max_length=30)
    name = models.CharField(max_length=120)
    standard = models.ForeignKey(
        Standard,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="subjects",
    )
    semester = models.ForeignKey(
        Semester,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="subjects",
    )

    class Meta:
        ordering = ["code", "name"]

    def clean(self):
        mode = getattr(self.institution, "mode", None)
        if mode == InstitutionMode.SCHOOL:
            if not self.standard or self.semester:
                raise ValidationError("For SCHOOL mode, 'standard' is required and 'semester' must be empty.")
            if self.standard.institution_id != self.institution_id:
                raise ValidationError({"standard": "Standard belongs to a different institution."})
        elif mode == InstitutionMode.COLLEGE:
            if not self.semester or self.standard:
                raise ValidationError("For COLLEGE mode, 'semester' is required and 'standard' must be empty.")
            if self.semester.department.institution_id != self.institution_id:
                raise ValidationError({"semester": "Semester belongs to a different institution."})
        else:
            raise ValidationError("Invalid or missing institution mode.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.code} - {self.name}"


class FacultyAssignment(models.Model):
    subject = models.ForeignKey(
        Subject,
        on_delete=models.CASCADE,
        related_name="faculty_assignments",
    )
    faculty = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="faculty_assignments",
    )
    division = models.ForeignKey(
        Division,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="faculty_assignments",
    )
    batch = models.ForeignKey(
        Batch,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="faculty_assignments",
    )

    class Meta:
        ordering = ["subject"]

    def clean(self):
        mode = getattr(self.subject.institution, "mode", None)
        if mode == InstitutionMode.SCHOOL:
            if not self.division or self.batch:
                raise ValidationError("For SCHOOL mode, 'division' is required and 'batch' must be empty.")
            if self.division.standard_id != self.subject.standard_id:
                raise ValidationError({"division": "Division does not match the subject's standard."})
        elif mode == InstitutionMode.COLLEGE:
            if not self.batch or self.division:
                raise ValidationError("For COLLEGE mode, 'batch' is required and 'division' must be empty.")
            if self.batch.semester_id != self.subject.semester_id:
                raise ValidationError({"batch": "Batch does not match the subject's semester."})

        if getattr(self.faculty, "institution_id", None) != self.subject.institution_id:
            raise ValidationError({"faculty": "Faculty must belong to the same institution."})

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        target = self.division or self.batch
        return f"{self.subject.code} -> {self.faculty} ({target})"


# ==========================================
# 4. TIMETABLE & SUBSTITUTE TEACHER
# ==========================================
class TimetableSlot(models.Model):
    assignment = models.ForeignKey(
        FacultyAssignment,
        on_delete=models.CASCADE,
        related_name="timetable_slots",
    )
    day_of_week = models.CharField(max_length=3, choices=DayOfWeek.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()
    room_or_lab = models.CharField(max_length=50, blank=True)
    substitute_faculty = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="substitute_slots",
    )
    substitute_date = models.DateField(null=True, blank=True)
    substitute_reason = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ["day_of_week", "start_time"]

    def clean(self):
        if self.start_time and self.end_time and self.start_time >= self.end_time:
            raise ValidationError({"end_time": "End time must be after start time."})

        inst_id = self.assignment.subject.institution_id
        if self.substitute_faculty:
            if getattr(self.substitute_faculty, "institution_id", None) != inst_id:
                raise ValidationError({"substitute_faculty": "Substitute faculty must belong to the same institution."})
            if not self.substitute_date:
                raise ValidationError({"substitute_date": "Substitute date is required when a substitute faculty is assigned."})
        elif self.substitute_date:
            raise ValidationError({"substitute_faculty": "Substitute faculty is required when substitute date is set."})

    def effective_faculty(self, check_date=None):
        target_date = check_date or timezone.localdate()
        if self.substitute_faculty and self.substitute_date == target_date:
            return self.substitute_faculty
        return self.assignment.faculty

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        target = self.assignment.division or self.assignment.batch
        return f"{self.get_day_of_week_display()} {self.start_time}-{self.end_time} | {self.assignment.subject.code} ({target})"