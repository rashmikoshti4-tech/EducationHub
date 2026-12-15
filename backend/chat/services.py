from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.utils import timezone
from accounts.models import ParentStudentLink
from .models import ChatMessage, ChatThread


def send_absent_alert(student, attendance_date=None, reason=""):
    # Use today's date if no attendance date is provided
    alert_date = attendance_date or timezone.localdate()

    # Fetch approved parent links for this student
    parent_links = ParentStudentLink.objects.filter(
        student=student,
    ).select_related("parent")

    parent_ids = list(parent_links.values_list("parent_id", flat=True))
    if not parent_ids:
        return None

    # Reuse existing chat thread for this student or create a new one
    thread = ChatThread.objects.filter(
        institution=student.institution,
        student=student,
    ).first()

    if not thread:
        thread = ChatThread.objects.create(
            institution=student.institution,
            student=student,
        )

    # Add linked parents to thread participants and bump updated_at
    thread.participants.add(*parent_ids)
    thread.save(update_fields=["updated_at"])

    # Format alert text without any mobile or phone numbers
    student_name = student.get_full_name() or student.username
    content = f"Absent Alert: {student_name} was marked absent on {alert_date}."
    if reason:
        content = f"{content} Reason: {reason}"

    # Save automated alert message in database
    msg = ChatMessage.objects.create(
        thread=thread,
        sender=None,
        content=content,
        is_alert=True,
        alert_type="absent",
    )

    # Broadcast alert to connected WebSocket clients in this thread
    channel_layer = get_channel_layer()
    if channel_layer:
        payload = {
            "id": msg.id,
            "thread_id": thread.id,
            "sender": None,
            "content": msg.content,
            "is_alert": msg.is_alert,
            "alert_type": msg.alert_type,
            "created_at": msg.created_at.isoformat(),
        }
        async_to_sync(channel_layer.group_send)(
            f"chat_thread_{thread.id}",
            {
                "type": "chat_message",
                "message": payload,
            },
        )

    return msg