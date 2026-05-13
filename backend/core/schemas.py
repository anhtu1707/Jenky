"""Pydantic schemas for request/response models."""
from dataclasses import dataclass
from typing import Optional
from pydantic import BaseModel, Field


# Dataclasses for internal use
@dataclass
class GenerationJob:
    """Internal job representation for queue."""
    job_id: str
    batch_id: str
    index: int
    total: int
    prompt: str
    negative_prompt: str = ""
    steps: int = 25
    width: int = 512
    height: int = 512
    guidance_scale: float = 7.5
    seed: int = -1
    model: str = "sd15"


@dataclass
class JobResult:
    """Result of a generation job."""
    job_id: str
    batch_id: str
    index: int
    total: int
    status: str  # "processing" | "done" | "error"
    image_b64: Optional[str] = None
    seed_used: int = 0
    error: Optional[str] = None


# Pydantic models for API
class BatchRequest(BaseModel):
    """Request model for batch generation."""
    prompt: str = Field(..., min_length=1, max_length=1000)
    negative_prompt: str = Field(default="", max_length=1000)
    count: int = Field(default=1, ge=1, le=20)
    steps: int = Field(default=25, ge=1, le=150)
    width: int = Field(default=512, ge=256, le=1024)
    height: int = Field(default=512, ge=256, le=1024)
    guidance_scale: float = Field(default=7.5, ge=1.0, le=20.0)
    seed: int = Field(default=-1, ge=-1)
    model: str = Field(default="sd15")


class BatchResponse(BaseModel):
    """Response model for batch generation."""
    batch_id: str
    count: int
    queue_depth: int
    job_ids: list[str]
    ws_url: str


class QueueStatusResponse(BaseModel):
    """Response model for queue status."""
    pending_jobs: int
    current_job: Optional[str] = None


class WebSocketEvent(BaseModel):
    """WebSocket event message."""
    event: str  # "processing" | "done" | "error"
    job_id: str
    batch_id: str
    index: int
    total: int
    image: Optional[str] = None  # base64 encoded
    seed: Optional[int] = None
    error: Optional[str] = None
    is_last: bool = False
    queue_position: int = 0
