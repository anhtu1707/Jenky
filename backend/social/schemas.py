"""Social media schemas and models."""
from pydantic import BaseModel
from typing import Optional, Literal
from datetime import datetime


# Platform connection
class PlatformConnection(BaseModel):
    platform: Literal["facebook", "twitter", "instagram", "linkedin"]
    connected: bool
    username: Optional[str] = None
    access_token: Optional[str] = None
    expires_at: Optional[datetime] = None


# Post models
class PostCreate(BaseModel):
    platform: str
    content: str
    scheduled_time: Optional[datetime] = None
    media_urls: list[str] = []


class Post(BaseModel):
    id: str
    platform: str
    content: str
    status: Literal["draft", "published", "scheduled", "failed"]
    created_at: datetime
    scheduled_time: Optional[datetime] = None
    published_at: Optional[datetime] = None
    media_urls: list[str] = []
    platform_post_id: Optional[str] = None


# Schedule models
class ScheduleRequest(BaseModel):
    platform: str
    content: str
    auto_schedule: bool = True
    preferred_time: Optional[datetime] = None


class ScheduledPost(BaseModel):
    id: str
    platform: str
    content: str
    scheduled_time: datetime
    status: Literal["pending", "posted", "failed"]
    created_at: datetime


# AI Assistant models
class AIAssistantRequest(BaseModel):
    message: str
    context: Optional[dict] = None


class AIAssistantResponse(BaseModel):
    message: str
    tool_calls: list[dict] = []
    suggestions: list[str] = []
