from datetime import timedelta
import hashlib
import hmac
from io import BytesIO

from chat.services import send_absent_alert
from django.conf import settings
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from django.db import IntegrityError
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import ParentStudentLink
from .chatbot import generate_chatbot_reply
from .early_warning import calculate_student_risk
from .models import (
    Assignment,
    AssignmentSubmission,
    AttendanceRecord,
    AuditLog,
    FeeRecord,
    HelpdeskTicket,
    HostelAllocation,
    LeaveRequest,
    MarksRecord,
    NoticeItem,
    StudyMaterial,
)
from .quiz_generator import generate_quiz
from .serializers import (
    AssignmentSerializer,
    AssignmentSubmissionSerializer,
    AttendanceRecordSerializer,
    AuditLogSerializer,
    FeeRecordSerializer,
    HelpdeskTicketSerializer,
    HostelAllocationSerializer,
    LeaveRequestSerializer,
    MarksRecordSerializer,
    NoticeItemSerializer,
    StudyMaterialSerializer,
)


def log_audit(actor, action, entity_type, entity_id="", details=""):
    AuditLog.objects.create(
        actor=actor if getattr(actor, "is_authenticated", False) else None,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id),
        details=details,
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
        obj = serializer.save(entered_by=self.request.user)
        log_audit(
            self.request.user,
            "MARKS_ENTERED",
            "MarksRecord",
            obj.pk,
            f"Student {obj.student_id} - {obj.subject}: {obj.marks_obtained}/{obj.total_marks}",
        )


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


def get_accessible_student_queryset(user):
    """Return only students the logged-in user is allowed to access."""
    role = str(getattr(user, "role", "")).upper()

    if user.is_superuser:
        return user.__class__.objects.filter(role="STUDENT")

    if not user.institution_id:
        return user.__class__.objects.none()

    if role == "ADMIN":
        return user.__class__.objects.filter(
            role="STUDENT",
            institution_id=user.institution_id,
        )

    if role == "FACULTY":
        return user.__class__.objects.filter(
            role="STUDENT",
            institution_id=user.institution_id,
        )

    if role == "STUDENT":
        return user.__class__.objects.filter(pk=user.pk)

    if role == "PARENT":
        linked_ids = ParentStudentLink.objects.filter(
            parent=user,
            student__institution_id=user.institution_id,
        ).values_list("student_id", flat=True)

        return user.__class__.objects.filter(
            pk__in=linked_ids,
            role="STUDENT",
        )

    return user.__class__.objects.none()


def get_accessible_marks_queryset(user):
    """Return marks visible to the logged-in user."""
    role = str(getattr(user, "role", "")).upper()

    if user.is_superuser:
        return MarksRecord.objects.all()

    if not user.institution_id:
        return MarksRecord.objects.none()

    if role in ("ADMIN", "FACULTY"):
        return MarksRecord.objects.filter(
            student__institution_id=user.institution_id
        )

    if role == "STUDENT":
        return MarksRecord.objects.filter(
            student=user,
            published=True,
        )

    if role == "PARENT":
        linked_ids = ParentStudentLink.objects.filter(
            parent=user,
            student__institution_id=user.institution_id,
        ).values_list("student_id", flat=True)

        return MarksRecord.objects.filter(
            student_id__in=linked_ids,
            published=True,
        )

    return MarksRecord.objects.none()


class MarksListCreateView(generics.ListCreateAPIView):
    serializer_class = MarksRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        role = str(getattr(self.request.user, "role", "")).upper()

        if not self.request.user.is_superuser and role not in ("ADMIN", "FACULTY"):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only Admin and Faculty can access the marks register.")

        queryset = get_accessible_marks_queryset(self.request.user)
        student_id = self.request.query_params.get("student")
        subject = self.request.query_params.get("subject")

        if student_id:
            queryset = queryset.filter(student_id=student_id)
        if subject:
            queryset = queryset.filter(subject__iexact=subject)

        return queryset.select_related("student", "entered_by")

    def perform_create(self, serializer):
        user = self.request.user
        role = str(getattr(user, "role", "")).upper()

        if not user.is_superuser and role not in ("ADMIN", "FACULTY"):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only Admin and Faculty can enter marks.")

        student = serializer.validated_data["student"]

        if student.role != "STUDENT":
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"student": "Selected user is not a student."})

        if not user.is_superuser and (
            not user.institution_id
            or student.institution_id != user.institution_id
        ):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You cannot enter marks for another institution.")

        obj = serializer.save(
            entered_by=user,
            published=False,
        )

        log_audit(
            user,
            "MARKS_ENTERED",
            "MarksRecord",
            obj.pk,
            f"Student {obj.student_id} - {obj.subject}: "
            f"{obj.marks_obtained}/{obj.total_marks}",
        )


class PrivateMarksListView(generics.ListAPIView):
    serializer_class = MarksRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = get_accessible_marks_queryset(user)

        student_id = self.request.query_params.get("student")
        if student_id:
            queryset = queryset.filter(student_id=student_id)

        return queryset.select_related("student", "entered_by")


class StudentSgpaCgpaView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, student_id):
        student = get_accessible_student_queryset(request.user).filter(
            pk=student_id
        ).first()

        if not student:
            return Response(
                {"detail": "You do not have permission to access this student's result."},
                status=status.HTTP_403_FORBIDDEN,
            )

        records = get_accessible_marks_queryset(request.user).filter(
            student=student
        )

        grade_points = []

        for rec in records:
            total = float(rec.total_marks or 0)
            percentage = (
                float(rec.marks_obtained or 0) / total * 100
                if total > 0 else 0.0
            )
            grade_points.append(min(10.0, percentage / 10.0))

        sgpa = (
            round(sum(grade_points) / len(grade_points), 2)
            if grade_points else 0.0
        )

        return Response({
            "student_id": student_id,
            "sgpa": sgpa,
            "cgpa": sgpa,
            "subjects_count": len(grade_points),
        })


class MarksheetPdfView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, student_id):
        student = get_accessible_student_queryset(request.user).filter(
            pk=student_id
        ).first()

        if not student:
            return Response(
                {"detail": "You do not have permission to access this student's marksheet."},
                status=status.HTTP_403_FORBIDDEN,
            )

        records = get_accessible_marks_queryset(request.user).filter(
            student=student
        ).select_related("student")

        try:
            from reportlab.lib.pagesizes import letter
            from reportlab.pdfgen import canvas
        except ImportError:
            return Response(
                {"detail": "ReportLab is required to generate PDF marksheets."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        buf = BytesIO()
        pdf = canvas.Canvas(buf, pagesize=letter)
        y = 750

        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(50, y, f"EducationHub - Marksheet ({student.username})")
        y -= 35

        pdf.setFont("Helvetica", 11)

        for rec in records:
            line = (
                f"{rec.subject} ({rec.exam_name}): "
                f"{rec.marks_obtained} / {rec.total_marks}"
            )
            pdf.drawString(50, y, line)
            y -= 20

            if y < 60:
                pdf.showPage()
                y = 750
                pdf.setFont("Helvetica", 11)

        pdf.save()
        buf.seek(0)

        response = HttpResponse(
            buf.getvalue(),
            content_type="application/pdf",
        )
        response["Content-Disposition"] = (
            f'attachment; filename="marksheet_{student_id}.pdf"'
        )
        return response


class MarksPublishView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        user = request.user
        role = str(getattr(user, "role", "")).upper()

        if not user.is_superuser and role != "ADMIN":
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only Admin can publish or unpublish results.")

        queryset = get_accessible_marks_queryset(user)
        record = get_object_or_404(queryset, pk=pk)

        published = request.data.get("published")

        if not isinstance(published, bool):
            return Response(
                {"detail": "published must be true or false."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        record.published = published
        record.save(update_fields=["published"])

        log_audit(
            user,
            "MARKS_PUBLISHED" if published else "MARKS_UNPUBLISHED",
            "MarksRecord",
            record.pk,
            f"Student {record.student_id} - {record.subject}",
        )

        return Response({
            "id": record.pk,
            "published": record.published,
            "detail": "Result published successfully." if published
            else "Result unpublished successfully.",
        })


class StudyMaterialListCreateView(generics.ListCreateAPIView):
    serializer_class = StudyMaterialSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = StudyMaterial.objects.select_related("uploaded_by")
        subject = self.request.query_params.get("subject")
        if subject:
            queryset = queryset.filter(subject__iexact=subject)
        return queryset

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)


class StudyMaterialSignedUrlView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        material = get_object_or_404(StudyMaterial, pk=pk)
        signer = TimestampSigner(salt="study-material-access")
        token = signer.sign(f"{material.pk}:{request.user.pk}")
        signed_url = request.build_absolute_uri(
            f"/api/feature/materials/access/?token={token}"
        )
        return Response(
            {
                "material_id": material.pk,
                "title": material.title,
                "signed_url": signed_url,
                "expires_in_seconds": 900,
            },
            status=status.HTTP_200_OK,
        )


class StudyMaterialAccessView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        token = request.query_params.get("token", "")
        signer = TimestampSigner(salt="study-material-access")
        try:
            unsigned = signer.unsign(token, max_age=900)
            material_id_str = unsigned.split(":")[0]
            material = get_object_or_404(StudyMaterial, pk=int(material_id_str))
            return Response(
                {
                    "id": material.pk,
                    "title": material.title,
                    "subject": material.subject,
                    "file_url": material.file_url,
                },
                status=status.HTTP_200_OK,
            )
        except SignatureExpired:
            return Response({"detail": "Signed URL expired."}, status=status.HTTP_400_BAD_REQUEST)

        except (BadSignature, ValueError):
            return Response({"detail": "Invalid signed URL token."}, status=status.HTTP_400_BAD_REQUEST)


class AssignmentListCreateView(generics.ListCreateAPIView):
    serializer_class = AssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Assignment.objects.select_related("created_by")
        subject = self.request.query_params.get("subject")
        if subject:
            queryset = queryset.filter(subject__iexact=subject)
        return queryset

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class AssignmentSubmitView(generics.ListCreateAPIView):
    serializer_class = AssignmentSubmissionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        assignment_id = self.kwargs["pk"]
        return AssignmentSubmission.objects.filter(assignment_id=assignment_id).select_related("student")

    def create(self, request, *args, **kwargs):
        assignment = get_object_or_404(Assignment, pk=kwargs["pk"])
        submission_url = request.data.get("submission_url", "")
        remarks = request.data.get("remarks", "")
        if not submission_url:
            return Response(
                {"detail": "submission_url is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        sub, _ = AssignmentSubmission.objects.update_or_create(
            assignment=assignment,
            student=request.user,
            defaults={
                "submission_url": submission_url,
                "remarks": remarks,
            },
        )
        serializer = self.get_serializer(sub)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AssignmentGradeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        submission = get_object_or_404(AssignmentSubmission, pk=pk)
        marks_awarded = request.data.get("marks_awarded")
        remarks = request.data.get("remarks", submission.remarks)

        submission.marks_awarded = marks_awarded
        submission.remarks = remarks
        submission.save()
        log_audit(
            request.user,
            "ASSIGNMENT_GRADED",
            "AssignmentSubmission",
            submission.pk,
            f"Marks: {marks_awarded}",
        )
        serializer = AssignmentSubmissionSerializer(submission)
        return Response(serializer.data, status=status.HTTP_200_OK)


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

        log_audit(
            request.user,
            f"LEAVE_{new_status}",
            "LeaveRequest",
            leave_req.pk,
            f"Applicant {leave_req.applicant_id} ({leave_req.start_date} to {leave_req.end_date})",
        )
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


class FeePayWebhookView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        fee = get_object_or_404(FeeRecord, pk=pk)
        txn_id = str(request.data.get("transaction_id", f"TXN-{fee.pk}-{int(timezone.now().timestamp())}"))
        signature = str(request.data.get("signature", ""))

        expected_sig = hmac.new(
            settings.SECRET_KEY.encode(),
            f"{fee.pk}:{fee.amount}:{txn_id}".encode(),
            hashlib.sha256,
        ).hexdigest()

        if signature and not hmac.compare_digest(signature, expected_sig):
            return Response({"detail": "Invalid payment webhook signature."}, status=status.HTTP_400_BAD_REQUEST)

        fee.status = "PAID"
        fee.transaction_id = txn_id
        if not fee.receipt_number:
            fee.receipt_number = f"RCPT-{fee.pk}-{int(timezone.now().timestamp())}"
        fee.paid_at = timezone.now()
        fee.save()

        log_audit(
            request.user,
            "FEE_PAID",
            "FeeRecord",
            fee.pk,
            f"Receipt {fee.receipt_number}, Txn {txn_id}, Amount {fee.amount}",
        )
        serializer = FeeRecordSerializer(fee)
        return Response(
            {
                "fee": serializer.data,
                "qr_payload": f"RECEIPT:{fee.receipt_number}|FEE:{fee.pk}|STU:{fee.student_id}|AMT:{fee.amount}",
            },
            status=status.HTTP_200_OK,
        )


class FeeReceiptPdfView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        fee = get_object_or_404(FeeRecord.objects.select_related("student"), pk=pk)
        try:
            from reportlab.lib.pagesizes import letter
            from reportlab.pdfgen import canvas
        except ImportError:
            return Response(
                {"detail": "Install reportlab (`pip install reportlab`) to generate PDF receipts."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        buf = BytesIO()
        pdf = canvas.Canvas(buf, pagesize=letter)
        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(50, 750, "EducationHub - Fee Payment Receipt")
        pdf.setFont("Helvetica", 12)
        pdf.drawString(50, 715, f"Receipt No: {fee.receipt_number or 'PENDING'}")
        pdf.drawString(50, 695, f"Fee Record ID: {fee.pk} | Student ID: {fee.student_id}")
        pdf.drawString(50, 675, f"Title: {fee.title}")
        pdf.drawString(50, 655, f"Amount: {fee.amount} | Status: {fee.status}")
        pdf.drawString(50, 635, f"Transaction ID: {fee.transaction_id or '-'}")
        pdf.drawString(50, 610, f"QR Verify Code: RCPT:{fee.receipt_number}|FEE:{fee.pk}|STU:{fee.student_id}")
        pdf.save()
        buf.seek(0)

        response = HttpResponse(buf.getvalue(), content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="fee_receipt_{fee.pk}.pdf"'
        return response


class DigitalQrIdView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        signer = TimestampSigner(salt="digital-qr-pass")
        qr_token = signer.sign(f"{user.pk}:{getattr(user, 'role', 'USER')}")
        return Response(
            {
                "user_id": user.pk,
                "username": getattr(user, "username", ""),
                "role": getattr(user, "role", ""),
                "qr_token": qr_token,
                "expires_in_seconds": 300,
            },
            status=status.HTTP_200_OK,
        )


class HostelAllocationListCreateView(generics.ListCreateAPIView):
    serializer_class = HostelAllocationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = HostelAllocation.objects.select_related("student")
        student_id = self.request.query_params.get("student")
        if student_id:
            queryset = queryset.filter(student_id=student_id)
        return queryset

    def perform_create(self, serializer):
        obj = serializer.save()
        log_audit(
            self.request.user,
            "HOSTEL_ALLOCATED",
            "HostelAllocation",
            obj.pk,
            f"Student {obj.student_id} -> {obj.block_name} {obj.room_number}",
        )


class HelpdeskTicketListCreateView(generics.ListCreateAPIView):
    serializer_class = HelpdeskTicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = HelpdeskTicket.objects.select_related("created_by")
        status_val = self.request.query_params.get("status")
        if status_val:
            queryset = queryset.filter(status=status_val.upper())
        return queryset

    def perform_create(self, serializer):
        obj = serializer.save(created_by=self.request.user)
        log_audit(
            self.request.user,
            "TICKET_CREATED",
            "HelpdeskTicket",
            obj.pk,
            obj.subject,
        )


class HelpdeskTicketUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        ticket = get_object_or_404(HelpdeskTicket, pk=pk)
        new_status = str(request.data.get("status", ticket.status)).upper()
        if new_status not in ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]:
            return Response({"detail": "Invalid ticket status."}, status=status.HTTP_400_BAD_REQUEST)

        ticket.status = new_status
        if "resolution_note" in request.data:
            ticket.resolution_note = request.data.get("resolution_note", "")
        ticket.save()

        log_audit(
            request.user,
            f"TICKET_{new_status}",
            "HelpdeskTicket",
            ticket.pk,
            ticket.resolution_note,
        )
        serializer = HelpdeskTicketSerializer(ticket)
        return Response(serializer.data, status=status.HTTP_200_OK)


class AuditLogListView(generics.ListAPIView):
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = AuditLog.objects.select_related("actor")
        entity_type = self.request.query_params.get("entity_type")
        if entity_type:
            queryset = queryset.filter(entity_type__iexact=entity_type)
        return queryset
        

