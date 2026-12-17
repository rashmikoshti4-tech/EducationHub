import uuid
from django.core.exceptions import ValidationError
from django.db import models


class AppointmentSlot(models.Model):
    institution = models.ForeignKey(
        'accounts.Institution',
        on_delete=models.CASCADE,
        related_name='appointment_slots',
    )
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    max_capacity = models.PositiveIntegerField(default=5)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['date', 'start_time']
        unique_together = ('institution', 'date', 'start_time', 'end_time')

    def __str__(self):
        return f"{self.institution} | {self.date} ({self.start_time} - {self.end_time})"

    @property
    def booked_count(self):
        return self.bookings.filter(status='Approved').count()

    @property
    def is_full(self):
        return self.booked_count >= self.max_capacity


class AdmissionBooking(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
        ('Cancelled', 'Cancelled'),
        ('Visited', 'Visited'),
    ]

    booking_id = models.CharField(max_length=12, unique=True, editable=False)
    institution = models.ForeignKey(
        'accounts.Institution',
        on_delete=models.CASCADE,
        related_name='admission_bookings',
    )
    slot = models.ForeignKey(
        AppointmentSlot,
        on_delete=models.PROTECT,
        related_name='bookings',
    )
    applicant_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15)
    email = models.EmailField(blank=True, null=True)
    course_or_standard = models.CharField(max_length=100)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='Pending')
    required_documents = models.TextField(
        blank=True,
        default="1. Marksheet\n2. Aadhar Card\n3. Passport Size Photo",
    )
    admin_note = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.booking_id:
            self.booking_id = f"ADM-{uuid.uuid4().hex[:6].upper()}"
        super().save(*args, **kwargs)

    def clean(self):
        if self.status == 'Approved' and self.slot.is_full:
            already_approved = (
                self.pk is not None
                and AdmissionBooking.objects.filter(pk=self.pk, status='Approved').exists()
            )
            if not already_approved:
                raise ValidationError("Aa slot ni capacity full thai gai chhe!")

    def __str__(self):
        return f"{self.booking_id} - {self.applicant_name} ({self.status})"