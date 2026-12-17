import csv
from django.contrib import admin, messages
from django.db.models import Case, IntegerField, Value, When
from django.http import HttpResponse
from django.shortcuts import redirect
from django.urls import path, reverse
from django.utils.html import format_html
from .models import AdmissionBooking, AppointmentSlot


@admin.register(AppointmentSlot)
class AppointmentSlotAdmin(admin.ModelAdmin):
    list_display = (
        "institution",
        "date",
        "start_time",
        "end_time",
        "max_capacity",
        "booked_count",
        "is_full",
        "is_active",
    )
    list_filter = ("institution", "date", "is_active")
    list_editable = ("max_capacity", "is_active")
    search_fields = ("institution__name",)

@admin.register(AdmissionBooking)
class AdmissionBookingAdmin(admin.ModelAdmin):
    list_display = (
        "booking_id",
        "applicant_name",
        "phone",
        "institution",
        "course_or_standard",
        "slot",
        "status_badge",
        "created_at",
        "quick_actions",
    )
    list_filter = ("status", "institution", "slot__date")
    search_fields = ("booking_id", "applicant_name", "phone", "email")
    readonly_fields = ("booking_id", "created_at")
    actions = [
        "approve_bookings",
        "reject_bookings",
        "export_bookings_csv",
    ]


    # 1. Show Pending bookings at the top
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.annotate(
            pending_rank=Case(
                When(status="Pending", then=Value(0)),
                When(status="Rejected", then=Value(1)),
                default=Value(2),
                output_field=IntegerField(),
            )
        ).order_by("pending_rank", "-created_at")

    # 2. Color badge for status
    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        colors = {
            "Pending": ("#f59e0b", "#111827"),
            "Approved": ("#16a34a", "#ffffff"),
            "Rejected": ("#dc2626", "#ffffff"),
        }
        bg, fg = colors.get(obj.status, ("#6b7280", "#ffffff"))
        return format_html(
            '<span style="background:{};color:{};padding:3px 8px;border-radius:10px;font-weight:600;font-size:11px;">{}</span>',
            bg,
            fg,
            obj.status,
        )

    # 3. Direct Approve / Reject buttons on pending rows
    @admin.display(description="Quick Actions")
    def quick_actions(self, obj):
        if obj.status == "Pending":
            approve_url = reverse("admin:admissions_admissionbooking_quick_approve", args=[obj.pk])
            reject_url = reverse("admin:admissions_admissionbooking_quick_reject", args=[obj.pk])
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
                "<int:booking_id>/quick-approve/",
                self.admin_site.admin_view(self.quick_approve_view),
                name="admissions_admissionbooking_quick_approve",
            ),
            path(
                "<int:booking_id>/quick-reject/",
                self.admin_site.admin_view(self.quick_reject_view),
                name="admissions_admissionbooking_quick_reject",
            ),
        ]
        return custom_urls + urls

    def quick_approve_view(self, request, booking_id):
        booking = self.get_object(request, booking_id)
        if booking:
            if booking.status != "Approved" and booking.slot and booking.slot.is_full:
                self.message_user(
                    request,
                    f"{booking.booking_id} approve nathi thayu — slot full chhe.",
                    level=messages.ERROR,
                )
            else:
                booking.status = "Approved"
                booking.save()
                self.message_user(
                    request, f"{booking.booking_id} approve thai gayu chhe.", level=messages.SUCCESS
                )
        return redirect(reverse("admin:admissions_admissionbooking_changelist"))

    def quick_reject_view(self, request, booking_id):
        booking = self.get_object(request, booking_id)
        if booking:
            booking.status = "Rejected"
            booking.save()
            self.message_user(
                request, f"{booking.booking_id} reject thai gayu chhe.", level=messages.WARNING
            )
        return redirect(reverse("admin:admissions_admissionbooking_changelist"))

    def changelist_view(self, request, extra_context=None):
        pending_count = AdmissionBooking.objects.filter(status="Pending").count()
        if pending_count > 0:
            messages.info(request, f"Pending Admission Bookings: {pending_count}")
        return super().changelist_view(request, extra_context=extra_context)

    @admin.action(description="Selected bookings Approve karo")
    def approve_bookings(self, request, queryset):
        approved_any = False
        for booking in queryset:
            if booking.status != "Approved" and booking.slot and booking.slot.is_full:
                self.message_user(
                    request,
                    f"{booking.booking_id} approve nathi thayu — slot full chhe.",
                    level=messages.ERROR,
                )
                continue
            booking.status = "Approved"
            booking.save()
            approved_any = True
        if approved_any:
            self.message_user(request, "Eligible bookings approve thai gaya chhe.", level=messages.SUCCESS)

    @admin.action(description="Selected bookings Reject karo")
    def reject_bookings(self, request, queryset):
        queryset.update(status="Rejected")
        self.message_user(request, "Selected bookings reject thai gaya chhe.", level=messages.WARNING)

    # 4. Export selected bookings to CSV
    @admin.action(description="Selected bookings CSV ma export karo")
    def export_bookings_csv(self, request, queryset):
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="admission_bookings.csv"'
        writer = csv.writer(response)
        writer.writerow([
            "Booking ID",
            "Applicant Name",
            "Phone",
            "Institution",
            "Course/Standard",
            "Status",
            "Created At",
        ])
        for b in queryset.select_related("institution", "slot"):
            writer.writerow([
                b.booking_id,
                b.applicant_name,
                b.phone,
                b.institution.name if b.institution else "",
                b.course_or_standard,
                b.status,
                b.created_at,
            ])
        return response