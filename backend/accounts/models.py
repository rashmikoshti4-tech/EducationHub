from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class Institution(models.Model):
    MODE_CHOICES = (
        ("SCHOOL", "School"),
        ("COLLEGE", "College"),
    )

    name = models.CharField(max_length=200)
    code = models.CharField(max_length=50, unique=True)
    mode = models.CharField(max_length=20, choices=MODE_CHOICES, default="SCHOOL")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.mode})"


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        FACULTY = "FACULTY", "Faculty"
        STUDENT = "STUDENT", "Student"
        PARENT = "PARENT", "Parent"

    class ApprovalStatus(models.TextChoices):
        PENDING_APPROVAL = "PENDING_APPROVAL", "Pending Approval"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT,
    )
    approval_status = models.CharField(
        max_length=20,
        choices=ApprovalStatus.choices,
        default=ApprovalStatus.PENDING_APPROVAL,
    )
    institution = models.ForeignKey(
        Institution,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
    )
    student_id = models.CharField(
        max_length=50,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
    )

    def save(self, *args, **kwargs):
        if self.is_superuser:
            self.role = self.Role.ADMIN
            self.approval_status = self.ApprovalStatus.APPROVED
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()} - {self.approval_status})"


class ParentStudentLink(models.Model):
    parent = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="linked_students",
        limit_choices_to={"role": User.Role.PARENT},
    )
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="linked_parents",
        limit_choices_to={"role": User.Role.STUDENT},
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("parent", "student")

    def __str__(self):
        return f"{self.parent.username} -> {self.student.username}"


class LoginOTP(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="login_otps",
    )
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    def is_valid(self):
        return (not self.is_used) and (timezone.now() <= self.expires_at)

    def __str__(self):
        return f"OTP for {self.user.username} ({self.code})"