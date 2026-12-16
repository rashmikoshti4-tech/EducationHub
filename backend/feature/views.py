from datetime import timedelta
from io import BytesIO

from django.db import IntegrityError
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from chat.services import send_absent_alert

from .models import (
    AttendanceRecord,
    FeeRecord,
    LeaveRequest,
    MarksRecord,
    NoticeItem,
)
from .serializers import (
    AttendanceRecordSerializer,
    FeeRecordSerializer,
    LeaveRequestSerializer,
    MarksRecordSerializer,
    NoticeItemSerializer,
)
class AttendanceListCreateView(generics.ListCreateAPIView):
    serializer_class = AttendanceRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = AttendanceRecord.objects.select_related("student", "marked_by")
        student_id = self.request.query_params.get("student")
        date_val = self.request.query_params.get("date")
        status_val = self.request.query_params.get("status")

        if student_id:
            queryset = queryset.filter(student_id=student_id)
        if date_val:
            queryset = queryset.filter(date=date_val)
        if status_val:
            queryset = queryset.filter(status=status_val.upper())
        return queryset

    def create(self, request, *args, **kwargs):
        student_id = request.data.get("student")
        date_val = request.data.get("date")
        subject_val = request.data.get("subject", "")

        if student_id and date_val:
            existing = AttendanceRecord.objects.filter(
                student_id=student_id,
                date=date_val,
                subject=subject_val,
            ).first()
            if existing:
                existing.status = str(request.data.get("status", existing.status)).upper()
                existing.remarks = request.data.get("remarks", existing.remarks)
                existing.marked_by = request.user
                existing.save()
                if existing.status == "ABSENT":
                    send_absent_alert(existing.student, existing.date, existing.remarks or "")
                serializer = self.get_serializer(existing)
                return Response(serializer.data, status=status.HTTP_200_OK)

        try:
            response = super().create(request, *args, **kwargs)
            if response.status_code == 201 and response.data.get("status") == "ABSENT":
                rec = AttendanceRecord.objects.select_related("student").get(pk=response.data["id"])
                send_absent_alert(rec.student, rec.date, rec.remarks or "")
            return response
        except IntegrityError:
            return Response(
                {"detail": "Duplicate attendance record for this student, date, and subject."},
                status=status.HTTP_400_BAD_REQUEST,
            )

    def perform_create(self, serializer):
        serializer.save(marked_by=self.request.user)

class MarksListCreateView(generics.ListCreateAPIView):
    serializer_class = MarksRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = MarksRecord.objects.select_related("student", "entered_by")
        student_id = self.request.query_params.get("student")
        subject = self.request.query_params.get("subject")

        if student_id:
            queryset = queryset.filter(student_id=student_id)
        if subject:
            queryset = queryset.filter(subject__iexact=subject)
        return queryset

    def perform_create(self, serializer):
        serializer.save(entered_by=self.request.user)


class PrivateMarksListView(generics.ListAPIView):
    serializer_class = MarksRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = MarksRecord.objects.select_related("student", "entered_by")
        role = str(getattr(user, "role", "")).upper()

        if role in ["ADMIN", "FACULTY"] or user.is_staff:
            student_id = self.request.query_params.get("student")
            if student_id:
                queryset = queryset.filter(student_id=student_id)
            return queryset

        return queryset.filter(student=user)


class StudentSgpaCgpaView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, student_id):
        records = MarksRecord.objects.filter(student_id=student_id)
        if not records.exists():
            return Response(
                {"student_id": student_id, "sgpa": 0.0, "cgpa": 0.0, "subjects_count": 0},
                status=status.HTTP_200_OK,
            )

        grade_points = []
        for rec in records:
            total = float(rec.total_marks or 0)
            pct = (float(rec.marks_obtained or 0) / total) * 100 if total > 0 else 0.0
            gp = min(10.0, pct / 10.0)
            grade_points.append(gp)

        sgpa = round(sum(grade_points) / len(grade_points), 2)
        cgpa = sgpa

        return Response(
            {
                "student_id": student_id,
                "sgpa": sgpa,
                "cgpa": cgpa,
                "subjects_count": len(grade_points),
            },
            status=status.HTTP_200_OK,
        )


class MarksheetPdfView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, student_id):
        try:
            from reportlab.lib.pagesizes import letter
            from reportlab.pdfgen import canvas
        except ImportError:
            return Response(
                {"detail": "Install reportlab (`pip install reportlab`) to generate PDF marksheets."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        records = MarksRecord.objects.filter(student_id=student_id).select_related("student")
        buf = BytesIO()
        pdf = canvas.Canvas(buf, pagesize=letter)
        y = 750
        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(50, y, f"EducationHub - Marksheet (Student ID: {student_id})")
        y -= 35
        pdf.setFont("Helvetica", 11)

        for rec in records:
            line = f"{rec.subject} ({rec.exam_name}): {rec.marks_obtained} / {rec.total_marks}"
            pdf.drawString(50, y, line)
            y -= 20
            if y < 60:
                pdf.showPage()
                y = 750

        pdf.save()
        buf.seek(0)
        response = HttpResponse(buf.getvalue(), content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="marksheet_{student_id}.pdf"'
        return response


class NoticeListCreateView(generics.ListCreateAPIView):
    serializer_class = NoticeItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = NoticeItem.objects.select_related("posted_by")
        audience = self.request.query_params.get("audience")

        if audience:
            queryset = queryset.filter(target_audience=audience.upper())
        return queryset

    def perform_create(self, serializer):
        serializer.save(posted_by=self.request.user)


class NoticeSelectAllView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        select_all = bool(request.data.get("select_all", True))
        NoticeItem.objects.all().update(is_selected=select_all)
        notices = NoticeItem.objects.select_related("posted_by")
        serializer = NoticeItemSerializer(notices, many=True)
        return Response(
            {"select_all": select_all, "notices": serializer.data},
            status=status.HTTP_200_OK,
        )


class NoticeToggleTickView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        notice = get_object_or_404(NoticeItem, pk=pk)
        if "is_selected" in request.data:
            notice.is_selected = bool(request.data.get("is_selected"))
        else:
            notice.is_selected = not notice.is_selected
        notice.save()
        serializer = NoticeItemSerializer(notice)
        return Response(serializer.data, status=status.HTTP_200_OK)


class LeaveListCreateView(generics.ListCreateAPIView):
    serializer_class = LeaveRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = LeaveRequest.objects.select_related("applicant", "approved_by")
        status_val = self.request.query_params.get("status")

        if status_val:
            queryset = queryset.filter(status=status_val.upper())
        return queryset

    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user, status="PENDING")


class LeaveApproveView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        leave_req = get_object_or_404(LeaveRequest, pk=pk)
        new_status = str(request.data.get("status", "APPROVED")).upper()

        if new_status not in ["APPROVED", "REJECTED", "PENDING"]:
            return Response(
                {"detail": "Invalid status. Use APPROVED, REJECTED, or PENDING."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        leave_req.status = new_status
        leave_req.approved_by = request.user
        leave_req.save()

        if new_status == "APPROVED":
            current_day = leave_req.start_date
            while current_day <= leave_req.end_date:
                AttendanceRecord.objects.update_or_create(
                    student=leave_req.applicant,
                    date=current_day,
                    subject="",
                    defaults={
                        "status": "LEAVE",
                        "remarks": f"Approved Leave: {leave_req.reason}",
                        "marked_by": request.user,
                    },
                )
                current_day += timedelta(days=1)

        serializer = LeaveRequestSerializer(leave_req)
        return Response(serializer.data, status=status.HTTP_200_OK)


class FeeListCreateView(generics.ListCreateAPIView):
    serializer_class = FeeRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = FeeRecord.objects.select_related("student")
        student_id = self.request.query_params.get("student")
        status_val = self.request.query_params.get("status")

        if student_id:
            queryset = queryset.filter(student_id=student_id)
        if status_val:
            queryset = queryset.filter(status=status_val.upper())
        return queryset