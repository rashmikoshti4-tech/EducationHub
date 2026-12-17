from django.urls import path
from .views import (
    AvailableSlotListView,
    AdmissionBookingCreateView,
    AdmissionBookingStatusView,
)

urlpatterns = [
    path('slots/', AvailableSlotListView.as_view(), name='admission-slots'),
    path('book/', AdmissionBookingCreateView.as_view(), name='admission-book'),
    path('status/', AdmissionBookingStatusView.as_view(), name='admission-status'),
]