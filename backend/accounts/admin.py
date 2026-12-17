import csv
from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.db.models import Case, IntegerField, Value, When
from django.http import HttpResponse
from django.shortcuts import redirect
from django.urls import path, reverse
from django.utils.html import format_html
from .models import Institution, ParentStudentLink, User


# Show institution details in Django admin
@admin.register(Institution)
class InstitutionAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "code", "mode", "created_at")
    search_fields = ("name", "code")


# Customize User admin so admin can easily approve or reject users
@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = (
        "username",
        "email",
        "role",
        "status_badge",
        "institution",
        "is_staff",
        "quick_actions",
    )
    list_filter = ("role", "approval_status", "institution", "is_staff", "is_active")
    search_fields = ("username", "email")
    actions = [
        "approve_selected_users",
        "reject_selected_users",
        "export_users_csv",
    ]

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

    # 1. Show Pending Approval users at the top
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.annotate(
            pending_rank=Case(
                When(approval_status=User.ApprovalStatus.PENDING_APPROVAL, then=Value(0)),
                When(approval_status=User.ApprovalStatus.REJECTED, then=Value(1)),
                default=Value(2),
                output_field=IntegerField(),
            )
        ).order_by("pending_rank", "-id")

    # 2. Color badge for approval status
    @admin.display(description="Approval Status", ordering="approval_status")
    def status_badge(self, obj):
        colors = {
            User.ApprovalStatus.PENDING_APPROVAL: ("#f59e0b", "#111827"),
            User.ApprovalStatus.APPROVED: ("#16a34a", "#ffffff"),
            User.ApprovalStatus.REJECTED: ("#dc2626", "#ffffff"),
        }
        bg, fg = colors.get(obj.approval_status, ("#6b7280", "#ffffff"))
        return format_html(
            '<span style="background:{};color:{};padding:3px 8px;border-radius:10px;font-weight:600;font-size:11px;">{}</span>',
            bg,
            fg,
            obj.get_approval_status_display(),
        )

    # 3. Direct Approve / Reject buttons on pending rows
    @admin.display(description="Quick Actions")
    def quick_actions(self, obj):
        if obj.approval_status == User.ApprovalStatus.PENDING_APPROVAL:
            approve_url = reverse("admin:accounts_user_quick_approve", args=[obj.pk])
            reject_url = reverse("admin:accounts_user_quick_reject", args=[obj.pk])
            return format_html(
                '<a class="button" style="background:#16a34a;color:#fff;padding:3px 8px;border-radius:4px;margin-right:4px;" href="{}">Approve</a>'
                '<a class="button" style="background:#dc2626;color:#fff;padding:3px 8px;border-radius:4px;" href="{}">Reject</a>',
                approve_url,
                reject_url,
            )
        return "-"

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                "<int:user_id>/quick-approve/",
                self.admin_site.admin_view(self.quick_approve_view),
                name="accounts_user_quick_approve",
            ),
            path(
                "<int:user_id>/quick-reject/",
                self.admin_site.admin_view(self.quick_reject_view),
                name="accounts_user_quick_reject",
            ),
        ]
        return custom_urls + urls

    def quick_approve_view(self, request, user_id):
        user = self.get_object(request, user_id)
        if user:
            user.approval_status = User.ApprovalStatus.APPROVED
            user.save(update_fields=["approval_status"])
            self.message_user(request, f"Approved '{user.username}'.", level=messages.SUCCESS)
        return redirect(reverse("admin:accounts_user_changelist"))

    def quick_reject_view(self, request, user_id):
        user = self.get_object(request, user_id)
        if user:
            user.approval_status = User.ApprovalStatus.REJECTED
            user.save(update_fields=["approval_status"])
            self.message_user(request, f"Rejected '{user.username}'.", level=messages.WARNING)
        return redirect(reverse("admin:accounts_user_changelist"))

    def changelist_view(self, request, extra_context=None):
        pending_qs = User.objects.filter(
            approval_status=User.ApprovalStatus.PENDING_APPROVAL
        )
        total_pending = pending_qs.count()
        if total_pending > 0:
            messages.info(
                request,
                f"Pending Approvals: {total_pending} "
                f"(Students: {pending_qs.filter(role=User.Role.STUDENT).count()}, "
                f"Parents: {pending_qs.filter(role=User.Role.PARENT).count()}, "
                f"Faculty: {pending_qs.filter(role=User.Role.FACULTY).count()})",
            )
        return super().changelist_view(request, extra_context=extra_context)

    @admin.action(description="Approve selected users")
    def approve_selected_users(self, request, queryset):
        updated = queryset.update(approval_status=User.ApprovalStatus.APPROVED)
        self.message_user(request, f"{updated} user(s) approved.", level=messages.SUCCESS)

    @admin.action(description="Reject selected users")
    def reject_selected_users(self, request, queryset):
        updated = queryset.update(approval_status=User.ApprovalStatus.REJECTED)
        self.message_user(request, f"{updated} user(s) rejected.", level=messages.WARNING)

    # 4. Export selected users to CSV
    @admin.action(description="Export selected users to CSV")
    def export_users_csv(self, request, queryset):
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="users_export.csv"'
        writer = csv.writer(response)
        writer.writerow(["ID", "Username", "Email", "Role", "Approval Status", "Institution"])
        for u in queryset.select_related("institution"):
            writer.writerow([
                u.id,
                u.username,
                u.email,
                u.role,
                u.approval_status,
                u.institution.name if u.institution else "",
            ])
        return response


# Show parent-student links in Django admin
@admin.register(ParentStudentLink)
class ParentStudentLinkAdmin(admin.ModelAdmin):
    list_display = ("id", "parent", "student", "created_at")