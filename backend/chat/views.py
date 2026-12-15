from django.shortcuts import render

# Create your views here.
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import ChatMessage, ChatThread
from .serializers import ChatMessageSerializer, ChatThreadSerializer
from .services import send_absent_alert

User = get_user_model()


def is_approved_user(user):
    # Allow superusers and approved accounts only
    return bool(
        user
        and user.is_authenticated
        and (user.is_superuser or getattr(user, "approval_status", "") == "APPROVED")
    )


class ChatThreadListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if not is_approved_user(request.user):
            return Response({"detail": "Account not approved."}, status=status.HTTP_403_FORBIDDEN)

        # Return threads where the current user is a participant
        threads = ChatThread.objects.filter(participants=request.user).prefetch_related(
            "participants", "student", "messages"
        )
        serializer = ChatThreadSerializer(threads, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ChatThreadMessagesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, thread_id):
        if not is_approved_user(request.user):
            return Response({"detail": "Account not approved."}, status=status.HTTP_403_FORBIDDEN)

        # Ensure user belongs to the requested thread
        thread = get_object_or_404(ChatThread, id=thread_id, participants=request.user)
        messages = thread.messages.select_related("sender").all()
        serializer = ChatMessageSerializer(messages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, thread_id):
        if not is_approved_user(request.user):
            return Response({"detail": "Account not approved."}, status=status.HTTP_403_FORBIDDEN)

        thread = get_object_or_404(ChatThread, id=thread_id, participants=request.user)
        content = (request.data.get("content") or "").strip()
        if not content:
            return Response({"detail": "Message content is required."}, status=status.HTTP_400_BAD_REQUEST)

        # Save message in DB and push live over WebSocket channel layer
        msg = ChatMessage.objects.create(
            thread=thread,
            sender=request.user,
            content=content,
            is_alert=False,
        )
        thread.save(update_fields=["updated_at"])

        serialized = ChatMessageSerializer(msg).data
        channel_layer = get_channel_layer()
        if channel_layer:
            async_to_sync(channel_layer.group_send)(
                f"chat_thread_{thread.id}",
                {
                    "type": "chat_message",
                    "message": serialized,
                },
            )

        return Response(serialized, status=status.HTTP_201_CREATED)


class TriggerAbsentAlertView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if not is_approved_user(request.user):
            return Response({"detail": "Account not approved."}, status=status.HTTP_403_FORBIDDEN)

        # Restrict alert triggering to staff/admin roles
        allowed_roles = {"ADMIN", "INSTITUTION_ADMIN", "TEACHER", "STAFF"}
        if not request.user.is_superuser and getattr(request.user, "role", "") not in allowed_roles:
            return Response({"detail": "Not allowed to send absent alerts."}, status=status.HTTP_403_FORBIDDEN)

        student_id = request.data.get("student_id")
        reason = (request.data.get("reason") or "").strip()
        student = get_object_or_404(User, id=student_id, role="STUDENT")

        alert_msg = send_absent_alert(student=student, reason=reason)
        if not alert_msg:
            return Response(
                {"detail": "No approved linked parent found for this student."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(ChatMessageSerializer(alert_msg).data, status=status.HTTP_201_CREATED)