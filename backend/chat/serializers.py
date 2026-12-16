from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import ChatMessage, ChatThread

User = get_user_model()


class ChatUserSerializer(serializers.ModelSerializer):
    # Expose only safe public profile fields (no phone/mobile number)
    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "role"]


class ChatMessageSerializer(serializers.ModelSerializer):
    sender = ChatUserSerializer(read_only=True)

    class Meta:
        model = ChatMessage
        fields = [
            "id",
            "thread",
            "sender",
            "content",
            "is_alert",
            "alert_type",
            "created_at",
        ]
        read_only_fields = ["id", "thread", "sender", "is_alert", "alert_type", "created_at"]


class ChatThreadSerializer(serializers.ModelSerializer):
    participants = ChatUserSerializer(many=True, read_only=True)
    student = ChatUserSerializer(read_only=True)
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = ChatThread
        fields = [
            "id",
            "institution",
            "student",
            "participants",
            "last_message",
            "created_at",
            "updated_at",
        ]

    def get_last_message(self, obj):
        # Return latest message preview without exposing mobile numbers
        msg = obj.messages.order_by("-created_at").first()
        if not msg:
            return None
        return {
            "id": msg.id,
            "content": msg.content,
            "is_alert": msg.is_alert,
            "alert_type": msg.alert_type,
            "created_at": msg.created_at.isoformat(),
        }