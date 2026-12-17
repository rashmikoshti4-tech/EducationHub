
from django.contrib import admin
from .models import AppointmentSlot, AdmissionBooking


@admin.register(AppointmentSlot)
class AppointmentSlotAdmin(admin.ModelAdmin):
    list_display = (
        'institution',
        'date',
        'start_time',
        'end_time',
        'max_capacity',
        'booked_count',
        'is_full',
        'is_active',
    )
    list_filter = ('institution', 'date', 'is_active')
    list_editable = ('max_capacity', 'is_active')
    search_fields = ('institution__name',)


@admin.register(AdmissionBooking)
class AdmissionBookingAdmin(admin.ModelAdmin):
    list_display = (
        'booking_id',
        'applicant_name',
        'phone',
        'institution',
        'course_or_standard',
        'slot',
        'status',
        'created_at',
    )
    list_filter = ('status', 'institution', 'slot__date')
    list_editable = ('status',)
    search_fields = ('booking_id', 'applicant_name', 'phone', 'email')
    readonly_fields = ('booking_id', 'created_at')
    actions = ['approve_bookings', 'reject_bookings']

    @admin.action(description="Selected bookings Approve karo")
    def approve_bookings(self, request, queryset):
        for booking in queryset:
            if booking.status != 'Approved' and booking.slot.is_full:
                self.message_user(
                    request,
                    f"{booking.booking_id} approve nathi thayu — slot full chhe.",
                    level='error',
                )
                continue
            booking.status = 'Approved'
            booking.save()
        self.message_user(request, "Eligible bookings approve thai gaya chhe.")

    @admin.action(description="Selected bookings Reject karo")
    def reject_bookings(self, request, queryset):
        queryset.update(status='Rejected')
        self.message_user(request, "Selected bookings reject thai gaya chhe.")