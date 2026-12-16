from django.urls import path
from . import consumers

# Map WebSocket URL to ChatConsumer
websocket_urlpatterns = [
    path("ws/chat/<int:thread_id>/", consumers.ChatConsumer.as_asgi()),
]