from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Institution, ParentStudentLink, User


# Show institution details in Django admin
@admin.register(Institution)
class InstitutionAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "code", "mode", "created_at")
    search_fields = ("name", "code")


# Customize User admin so admin can easily approve or reject users
@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("username", "email", "role", "approval_status", "institution", "is_staff")
    list_filter = ("role", "approval_status", "institution", "is_staff", "is_active")
    search_fields = ("username", "email")

    # Add role, approval_status, and institution to the user edit form
    fieldsets = BaseUserAdmin.fieldsets + (
        (
            "Role & Approval",
            {"fields": ("role", "approval_status", "institution")},
        ),
    )

    # Show these fields when creating a new user in admin
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        (
            "Role & Approval",
            {"fields": ("role", "approval_status", "institution")},
        ),
    )


# Show parent-student links in Django admin
@admin.register(ParentStudentLink)
class ParentStudentLinkAdmin(admin.ModelAdmin):
    list_display = ("id", "parent", "student", "created_at")