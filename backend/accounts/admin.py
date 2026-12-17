from django.contrib import admin, messages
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
    actions = ["approve_selected_users", "reject_selected_users"]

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

    def changelist_view(self, request, extra_context=None):
        pending_qs = User.objects.filter(
            approval_status=User.ApprovalStatus.PENDING_APPROVAL
        )
        total_pending = pending_qs.count()
        students_pending = pending_qs.filter(role=User.Role.STUDENT).count()
        parents_pending = pending_qs.filter(role=User.Role.PARENT).count()
        faculty_pending = pending_qs.filter(role=User.Role.FACULTY).count()

        if total_pending > 0:
            messages.info(
                request,
                f"Pending Approvals: {total_pending} "
                f"(Students: {students_pending}, Parents: {parents_pending}, Faculty: {faculty_pending})",
            )

        return super().changelist_view(request, extra_context=extra_context)

    @admin.action(description="Approve selected users")
    def approve_selected_users(self, request, queryset):
        updated = queryset.update(approval_status=User.ApprovalStatus.APPROVED)
        self.message_user(
            request, f"{updated} user(s) approved.", level=messages.SUCCESS
        )

    @admin.action(description="Reject selected users")
    def reject_selected_users(self, request, queryset):
        updated = queryset.update(approval_status=User.ApprovalStatus.REJECTED)
        self.message_user(
            request, f"{updated} user(s) rejected.", level=messages.WARNING
        )


# Show parent-student links in Django admin
@admin.register(ParentStudentLink)
class ParentStudentLinkAdmin(admin.ModelAdmin):
    list_display = ("id", "parent", "student", "created_at")