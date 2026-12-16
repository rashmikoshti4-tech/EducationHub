import json
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from .models import ChatMessage, ChatThread


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Read thread_id from URL and create unique channel group name
        self.thread_id = self.scope["url_route"]["kwargs"]["thread_id"]
        self.room_group_name = f"chat_thread_{self.thread_id}"
        user = self.scope.get("user")

        # Reject unauthenticated users
        if not user or not user.is_authenticated:
            await self.close()
            return

        # Allow only approved users who belong to this thread
        has_access = await self.user_can_access_thread(user, self.thread_id)
        if not has_access:
            await self.close()
            return

        # Join the chat room group and accept WebSocket connection
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name,
        )
        await self.accept()

    async def disconnect(self, close_code):
        # Leave the chat room group when connection closes
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name,
            )

    async def receive(self, text_data):
        # Parse incoming JSON text safely
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            return

        content = (data.get("content") or "").strip()
        if not content:
            return

        user = self.scope["user"]
        payload = await self.save_message(user, self.thread_id, content)
        if not payload:
            return

        # Broadcast message to everyone in the same thread group
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "chat_message",
                "message": payload,
            },
        )

    async def chat_message(self, event):
        # Send message JSON to the connected client
        await self.send(text_data=json.dumps(event["message"]))

    @database_sync_to_async
    def user_can_access_thread(self, user, thread_id):
        # Check approval status and thread membership
        if getattr(user, "approval_status", "") != "APPROVED" and not user.is_superuser:
            return False
        return ChatThread.objects.filter(
            id=thread_id,
            participants=user,
        ).exists()

    @database_sync_to_async
    def save_message(self, user, thread_id, content):
        # Save normal chat message and update thread timestamp
        thread = ChatThread.objects.filter(id=thread_id, participants=user).first()
        if not thread:
            return None

        msg = ChatMessage.objects.create(
            thread=thread,
            sender=user,
            content=content,
            is_alert=False,
        )
        thread.save(update_fields=["updated_at"])

        # Exclude phone/mobile number for privacy
        return {
            "id": msg.id,
            "thread_id": thread.id,
            "sender": {
                "id": user.id,
                "username": user.username,
                "role": user.role,
            },
            "content": msg.content,
            "is_alert": msg.is_alert,
            "alert_type": msg.alert_type,
            "created_at": msg.created_at.isoformat(),
        }