from collections import defaultdict
from decimal import Decimal
from .models import AttendanceRecord, MarksRecord


def _max_consecutive_absent(records) -> int:
    """Counts maximum consecutive ABSENT entries in chronological order."""
    ordered = sorted(records, key=lambda r: (r.date, r.id))
    streak = 0
    max_streak = 0
    for rec in ordered:
        if rec.status == "ABSENT":
            streak += 1
            if streak > max_streak:
                max_streak = streak
        else:
            streak = 0
    return max_streak


def calculate_student_risk(student_id: int, consecutive_absent_limit: int = 3) -> dict:
    attendance_qs = list(AttendanceRecord.objects.filter(student_id=student_id))
    total_classes = len(attendance_qs)
    attended_classes = sum(1 for r in attendance_qs if r.status in ("PRESENT", "LATE"))
    attendance_pct = (
        round((attended_classes / total_classes) * 100, 2) if total_classes > 0 else 100.0
    )
    max_consecutive_absent = _max_consecutive_absent(attendance_qs)

    marks_qs = list(MarksRecord.objects.filter(student_id=student_id))
    marks_pct = None
    if marks_qs:
        total_obtained = sum((m.marks_obtained for m in marks_qs), Decimal("0"))
        total_max = sum((m.total_marks for m in marks_qs if m.total_marks > 0), Decimal("0"))
        if total_max > 0:
            marks_pct = round(float((total_obtained / total_max) * Decimal("100")), 2)

    # Subject-wise attendance & marks tracking
    subj_att = defaultdict(list)
    for r in attendance_qs:
        subj_att[r.subject or "General"].append(r)

    subj_marks = defaultdict(list)
    for m in marks_qs:
        subj_marks[m.subject or "General"].append(m)

    subject_warnings = []
    all_subjects = set(subj_att.keys()) | set(subj_marks.keys())
    for subj in sorted(all_subjects):
        s_att_list = subj_att.get(subj, [])
        s_att_pct = None
        if s_att_list:
            s_present = sum(1 for r in s_att_list if r.status in ("PRESENT", "LATE"))
            s_att_pct = round((s_present / len(s_att_list)) * 100, 2)

        s_marks_list = subj_marks.get(subj, [])
        s_marks_pct = None
        if s_marks_list:
            s_obt = sum((m.marks_obtained for m in s_marks_list), Decimal("0"))
            s_tot = sum((m.total_marks for m in s_marks_list if m.total_marks > 0), Decimal("0"))
            if s_tot > 0:
                s_marks_pct = round(float((s_obt / s_tot) * Decimal("100")), 2)

        low_att = s_att_pct is not None and s_att_pct < 75
        low_marks = s_marks_pct is not None and s_marks_pct < 50
        if low_att or low_marks:
            subject_warnings.append(
                {
                    "subject": subj,
                    "attendance_percentage": s_att_pct,
                    "marks_percentage": s_marks_pct,
                }
            )

    reasons = []
    risk_level = "LOW"

    if total_classes > 0 and attendance_pct < 75:
        reasons.append(f"Overall attendance is {attendance_pct}% (below 75%)")
        risk_level = "HIGH" if attendance_pct < 60 else "MEDIUM"

    if max_consecutive_absent >= consecutive_absent_limit:
        reasons.append(
            f"Consecutive absent streak reached {max_consecutive_absent} days (limit: {consecutive_absent_limit})"
        )
        risk_level = "HIGH"

    if marks_pct is not None and marks_pct < 50:
        reasons.append(f"Overall marks average is {marks_pct}% (below 50%)")
        if marks_pct < 35:
            risk_level = "HIGH"
        elif risk_level != "HIGH":
            risk_level = "MEDIUM"

    if subject_warnings:
        weak_names = ", ".join(w["subject"] for w in subject_warnings)
        reasons.append(f"Low performance/attendance in subject(s): {weak_names}")
        if risk_level == "LOW":
            risk_level = "MEDIUM"

    if risk_level == "HIGH":
        recommended_action = (
            "Urgent advisor/parent review required: attend all upcoming classes and schedule remedial help for weak subjects."
        )
    elif risk_level == "MEDIUM":
        recommended_action = (
            "Improve class consistency and practice weak topics/assignments before the next evaluation."
        )
    else:
        recommended_action = "Performance and attendance are on track. Keep up the steady routine."

    return {
        "student_id": student_id,
        "risk_level": risk_level,
        "alert_triggered": len(reasons) > 0,
        "attendance_percentage": attendance_pct,
        "total_classes": total_classes,
        "attended_classes": attended_classes,
        "max_consecutive_absent": max_consecutive_absent,
        "marks_percentage": marks_pct,
        "subject_warnings": subject_warnings,
        "reasons": reasons,
        "recommended_action": recommended_action,
    }