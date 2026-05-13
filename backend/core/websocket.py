"""WebSocket connection manager."""
from typing import Dict
from fastapi import WebSocket
import json


class WebSocketManager:
    """Manage WebSocket connections per batch_id."""

    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, batch_id: str, websocket: WebSocket):
        """Accept and store WebSocket connection."""
        await websocket.accept()
        self.active_connections[batch_id] = websocket
        print(f"✓ WebSocket connected: {batch_id}")

    def disconnect(self, batch_id: str):
        """Remove WebSocket connection."""
        if batch_id in self.active_connections:
            del self.active_connections[batch_id]
            print(f"✗ WebSocket disconnected: {batch_id}")

    async def send_event(self, batch_id: str, event_data: dict):
        """Send event to specific batch WebSocket."""
        if batch_id in self.active_connections:
            try:
                await self.active_connections[batch_id].send_text(
                    json.dumps(event_data)
                )
            except Exception as e:
                print(f"⚠ WebSocket send error for {batch_id}: {e}")
                self.disconnect(batch_id)

    async def broadcast(self, event_data: dict):
        """Broadcast event to all connected WebSockets."""
        disconnected = []
        for batch_id, websocket in self.active_connections.items():
            try:
                await websocket.send_text(json.dumps(event_data))
            except Exception as e:
                print(f"⚠ Broadcast error for {batch_id}: {e}")
                disconnected.append(batch_id)

        # Clean up disconnected
        for batch_id in disconnected:
            self.disconnect(batch_id)


# Global WebSocket manager instance
ws_manager = WebSocketManager()
