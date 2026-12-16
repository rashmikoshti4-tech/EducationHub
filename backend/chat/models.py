from django.conf import settings
from django.db import models


class ChatThread(models.Model):
    # School or college that owns this chat thread
    institution = models.ForeignKey(
        "accounts.Institution",
        on_delete=models.CASCADE,
        related_name="chat_threads",
        null=True,
        blank=True,
    )
    # Student this conversation or absent alert is about
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="student_chat_threads",
        limit_choices_to={"role": "STUDENT"},
        null=True,
        blank=True,
    )
    # Users allowed inside this thread (parent, faculty, admin)
    participants = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name="chat_threads",
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        # Show most recently active threads first
        ordering = ["-updated_at"]

    def __str__(self):
        return f"Thread #{self.pk}"


class ChatMessage(models.Model):
    # Chat room where this message belongs
    thread = models.ForeignKey(
        ChatThread,
        on_delete=models.CASCADE,
        related_name="messages",
    )
    # User who sent the message (null for automatic system alerts)
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="sent_chat_messages",
    )
    # Message text or alert body 
    content = models.TextField()
    is_alert = models.BooleanField(default=False)
    alert_type = models.CharField(max_length=50, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # Show messages from oldest to newest
        ordering = ["created_at"]

    def __str__(self):
        tag = "[ALERT]" if self.is_alert else "[MSG]"
        return f"{tag} Thread #{self.thread_id}: {self.content[:30]}"