from datetime import timedelta

from django.db import IntegrityError
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from chat.services import send_absent_alert
from .early_warning import calculate_student_risk
from .chatbot import generate_chatbot_reply
from .quiz_generator import generate_quiz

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

class EarlyWarningView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        student_param = request.query_params.get("student")
        if student_param:
            try:
                student_id = int(student_param)
            except ValueError:
                return Response(
                    {"detail": "Invalid student ID."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        else:
            student_id = request.user.id

        # Students can only view their own early-warning alert
        user_role = str(getattr(request.user, "role", "")).upper()
        if user_role == "STUDENT" and request.user.id != student_id:
            return Response(
                {"detail": "You do not have permission to view another student's alert."},
                status=status.HTTP_403_FORBIDDEN,
            )

        data = calculate_student_risk(student_id)
        return Response(data, status=status.HTTP_200_OK)
class ChatbotView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        message = request.data.get("message", "")
        student_param = request.data.get("student_id")

        requested_student_id = None
        if student_param is not None and str(student_param).strip() != "":
            try:
                requested_student_id = int(student_param)
            except (TypeError, ValueError):
                return Response(
                    {"detail": "Invalid student_id."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        result = generate_chatbot_reply(
            user=request.user,
            message=message,
            requested_student_id=requested_student_id,
        )
        status_code = result.pop("status_code", status.HTTP_200_OK)
        return Response(result, status=status_code)
class QuizGeneratorView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        subject = request.data.get("subject", "")
        topic = request.data.get("topic", "")
        num_questions = request.data.get("num_questions", 5)
        difficulty = request.data.get("difficulty", "MEDIUM")

        if not str(subject).strip() and not str(topic).strip():
            return Response(
                {"detail": "Please provide at least 'subject' or 'topic'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        quiz_data = generate_quiz(
            subject=subject,
            topic=topic,
            num_questions=num_questions,
            difficulty=difficulty,
        )
        return Response(quiz_data, status=status.HTTP_200_OK)