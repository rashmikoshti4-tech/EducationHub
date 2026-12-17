from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AdmissionBooking, AppointmentSlot
from .serializers import (
    AdmissionBookingCreateSerializer,
    AdmissionBookingStatusSerializer,
    AppointmentSlotSerializer,
)


class AvailableSlotListView(generics.ListAPIView):
    """GET /api/admissions/slots/?institution=<id>&date=YYYY-MM-DD"""

    serializer_class = AppointmentSlotSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = AppointmentSlot.objects.filter(is_active=True).select_related(
            "institution"
        )
        institution_id = self.request.query_params.get("institution")
        date_str = self.request.query_params.get("date")

        if institution_id:
            queryset = queryset.filter(institution_id=institution_id)
        if date_str:
            queryset = queryset.filter(date=date_str)

        return queryset


class AdmissionBookingCreateView(generics.CreateAPIView):
    """POST /api/admissions/book/"""

    queryset = AdmissionBooking.objects.all()
    serializer_class = AdmissionBookingCreateSerializer
    permission_classes = [AllowAny]


class AdmissionBookingStatusView(APIView):
    """GET /api/admissions/status/?booking_id=ADM-XXXXXX&phone=9876543210"""

    permission_classes = [AllowAny]

    def get(self, request):
        booking_id = request.query_params.get("booking_id", "").strip().upper()
        phone = request.query_params.get("phone", "").strip()

        if not booking_id and not phone:
            return Response(
                {"detail": "Krupa kari ne booking_id athva phone number aapo."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        queryset = AdmissionBooking.objects.select_related("institution", "slot")
        if booking_id and phone:
            bookings = queryset.filter(booking_id=booking_id, phone=phone)
        elif booking_id:
            bookings = queryset.filter(booking_id=booking_id)
        else:
            bookings = queryset.filter(phone=phone)

        if not bookings.exists():
            return Response(
                {"detail": "Aa details mate koi booking malyu nathi."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = AdmissionBookingStatusSerializer(bookings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)