from django.urls import path

from .views import (
    ChatThreadListView,
    ChatThreadMessagesView,
    TriggerAbsentAlertView,
)

urlpatterns = [
    path("threads/", ChatThreadListView.as_view(), name="chat-thread-list"),
    path(
        "threads/<int:thread_id>/messages/",
        ChatThreadMessagesView.as_view(),
        name="chat-thread-messages",
    ),
    path(
        "alerts/absent/",
        TriggerAbsentAlertView.as_view(),
        name="chat-trigger-absent-alert",
    ),
]