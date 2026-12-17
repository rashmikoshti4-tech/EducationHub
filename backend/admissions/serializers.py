from rest_framework import serializers
from .models import AppointmentSlot, AdmissionBooking


class AppointmentSlotSerializer(serializers.ModelSerializer):
    institution_name = serializers.CharField(source='institution.name', read_only=True)
    day_name = serializers.SerializerMethodField()
    booked_count = serializers.IntegerField(read_only=True)
    is_full = serializers.BooleanField(read_only=True)
    available_seats = serializers.SerializerMethodField()

    class Meta:
        model = AppointmentSlot
        fields = [
            'id',
            'institution',
            'institution_name',
            'date',
            'day_name',
            'start_time',
            'end_time',
            'max_capacity',
            'booked_count',
            'available_seats',
            'is_full',
        ]

    def get_day_name(self, obj):
        return obj.date.strftime('%A')

    def get_available_seats(self, obj):
        return max(obj.max_capacity - obj.booked_count, 0)


class AdmissionBookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdmissionBooking
        fields = [
            'id',
            'booking_id',
            'institution',
            'slot',
            'applicant_name',
            'phone',
            'email',
            'course_or_standard',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'booking_id', 'status', 'created_at']

    def validate(self, attrs):
        slot = attrs.get('slot')
        institution = attrs.get('institution')
        phone = attrs.get('phone')

        if not slot.is_active:
            raise serializers.ValidationError({"slot": "Aa slot active nathi."})

        if institution and slot.institution_id != institution.id:
            raise serializers.ValidationError({"slot": "Aa slot select karela institution no nathi."})

        if slot.is_full:
            raise serializers.ValidationError({"slot": "Aa slot full thai gayo chhe, bijo slot pasand karo."})

        already_pending = AdmissionBooking.objects.filter(
            slot=slot,
            phone=phone,
            status__in=['Pending', 'Approved'],
        ).exists()
        if already_pending:
            raise serializers.ValidationError("Aa mobile number thi aa slot ma already booking chhe.")

        return attrs


class AdmissionBookingStatusSerializer(serializers.ModelSerializer):
    institution_name = serializers.CharField(source='institution.name', read_only=True)
    date = serializers.DateField(source='slot.date', read_only=True)
    day_name = serializers.SerializerMethodField()
    start_time = serializers.TimeField(source='slot.start_time', read_only=True)
    end_time = serializers.TimeField(source='slot.end_time', read_only=True)

    class Meta:
        model = AdmissionBooking
        fields = [
            'booking_id',
            'applicant_name',
            'phone',
            'institution_name',
            'course_or_standard',
            'status',
            'date',
            'day_name',
            'start_time',
            'end_time',
            'required_documents',
            'admin_note',
        ]

    def get_day_name(self, obj):
        return obj.slot.date.strftime('%A')