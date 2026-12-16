from decimal import Decimal
from .early_warning import calculate_student_risk
from .models import (
    AttendanceRecord,
    FeeRecord,
    LeaveRequest,
    MarksRecord,
    NoticeItem,
)


def _resolve_target_student_id(user, requested_student_id=None):
    role = str(getattr(user, "role", "")).upper()
    is_privileged = bool(
        getattr(user, "is_staff", False)
        or getattr(user, "is_superuser", False)
        or role in ("FACULTY", "ADMIN", "STAFF")
    )

    if requested_student_id is not None:
        if not is_privileged and int(requested_student_id) != user.id:
            return None, "You can only access your own personal academic and fee records."
        return int(requested_student_id), None

    return user.id, None


def generate_chatbot_reply(user, message: str, requested_student_id=None) -> dict:
    msg = (message or "").strip()
    lower_msg = msg.lower()

    if not msg:
        return {
            "allowed": False,
            "status_code": 400,
            "reply": "Please enter a question or message.",
        }

    target_student_id, privacy_error = _resolve_target_student_id(user, requested_student_id)
    if privacy_error:
        return {
            "allowed": False,
            "status_code": 403,
            "reply": f"Privacy safeguard triggered: {privacy_error}",
        }

    # 1. Attendance query
    if any(k in lower_msg for k in ["attendance", "hajri", "present", "absent", "leave"]):
        qs = AttendanceRecord.objects.filter(student_id=target_student_id)
        total = qs.count()
        present = qs.filter(status__in=["PRESENT", "LATE"]).count()
        pct = round((present / total) * 100, 2) if total > 0 else 100.0
        leaves_count = LeaveRequest.objects.filter(applicant_id=target_student_id).count()
        return {
            "allowed": True,
            "status_code": 200,
            "intent": "attendance",
            "target_student_id": target_student_id,
            "reply": (
                f"Attendance summary (Student #{target_student_id}): {pct}% "
                f"({present}/{total} attended/late). Total leave requests: {leaves_count}."
            ),
        }

    # 2. Marks / Exam / Risk query
    if any(k in lower_msg for k in ["mark", "marks", "exam", "score", "result", "risk", "warning"]):
        risk = calculate_student_risk(target_student_id)
        marks_qs = MarksRecord.objects.filter(student_id=target_student_id)
        recent_items = [
            f"{m.subject} ({m.exam_name}): {m.marks_obtained}/{m.total_marks}"
            for m in marks_qs[:5]
        ]
        marks_summary = ", ".join(recent_items) if recent_items else "No marks records found yet."
        return {
            "allowed": True,
            "status_code": 200,
            "intent": "marks_and_risk",
            "target_student_id": target_student_id,
            "reply": (
                f"Risk level: {risk['risk_level']} | Attendance: {risk['attendance_percentage']}% | "
                f"Recent marks: {marks_summary}. Tip: {risk['recommended_action']}"
            ),
        }

    # 3. Fee query
    if any(k in lower_msg for k in ["fee", "fees", "due", "pending", "paid", "payment"]):
        fees = FeeRecord.objects.filter(student_id=target_student_id)
        pending_total = sum(
            (f.amount for f in fees if f.status in ("PENDING", "OVERDUE")),
            Decimal("0"),
        )
        return {
            "allowed": True,
            "status_code": 200,
            "intent": "fees",
            "target_student_id": target_student_id,
            "reply": (
                f"Fee summary (Student #{target_student_id}): {fees.count()} record(s) found; "
                f"Pending/Overdue amount: {pending_total}."
            ),
        }

    # 4. Notices query (public/audience notices only)
    if any(k in lower_msg for k in ["notice", "notices", "announcement", "circular"]):
        role = str(getattr(user, "role", "")).upper()
        if role == "STUDENT":
            notices = NoticeItem.objects.filter(target_audience__in=["ALL", "STUDENTS"])[:5]
        elif role == "FACULTY":
            notices = NoticeItem.objects.filter(target_audience__in=["ALL", "FACULTY"])[:5]
        elif role == "PARENTS":
            notices = NoticeItem.objects.filter(target_audience__in=["ALL", "PARENTS"])[:5]
        else:
            notices = NoticeItem.objects.all()[:5]

        titles = [n.title for n in notices]
        reply_text = (
            "Latest notices: " + "; ".join(titles)
            if titles
            else "No active notices available right now."
        )
        return {
            "allowed": True,
            "status_code": 200,
            "intent": "notices",
            "target_student_id": target_student_id,
            "reply": reply_text,
        }

    # 5. Default 24x7 help response
    return {
        "allowed": True,
        "status_code": 200,
        "intent": "general_help",
        "target_student_id": target_student_id,
        "reply": (
            "24x7 Assistant ready! You can ask about your attendance, marks, early-warning risk, "
            "fee status, or latest notices. (Access is strictly scoped to your permitted records.)"
        ),
    }