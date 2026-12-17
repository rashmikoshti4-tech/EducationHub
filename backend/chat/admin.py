
from django.contrib import admin

from .models import ChatMessage, ChatThread


@admin.register(ChatThread)
class ChatThreadAdmin(admin.ModelAdmin):
    list_display = ("id", "institution", "student", "created_at", "updated_at")
    list_filter = ("institution", "created_at")
    search_fields = ("student__username", "institution__name")
    filter_horizontal = ("participants",)


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = (
        "id", "thread", "sender", "is_alert",
        "alert_type", "short_content", "created_at"
    )
    list_filter = ("is_alert", "alert_type", "created_at")
    search_fields = ("content", "sender__username", "thread__student__username")

    @admin.display(description="Message")
    def short_content(self, obj):
        return obj.content[:50]
