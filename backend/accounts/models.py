from django.contrib.auth.models import AbstractUser
from django.db import models

# Create your models here.
class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        FACULTY = "FACULTY", "Faculty"
        STUDENT = "STUDENT", "Student"
        PARENT = "PARENT", "Parent"

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT,
    )

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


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