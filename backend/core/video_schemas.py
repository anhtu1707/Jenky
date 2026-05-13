"""Video generation schemas."""
from pydantic import BaseModel, Field
from typing import Optional, Literal


class VideoGenerationRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=1000)
    negative_prompt: str = Field(default="", max_length=1000)
    num_frames: int = Field(default=16, ge=8, le=64)
    fps: int = Field(default=8, ge=4, le=30)
    width: int = Field(default=512, ge=256, le=1024)
    height: int = Field(default=512, ge=256, le=1024)
    num_inference_steps: int = Field(default=25, ge=1, le=100)
    guidance_scale: float = Field(default=7.5, ge=1.0, le=20.0)
    seed: int = Field(default=-1, ge=-1)
    model: Literal["svd", "animatediff"] = Field(default="svd")


class VideoGenerationResponse(BaseModel):
    success: bool
    filepath: str
    seed: int
    model: str
    num_frames: int
    fps: int
    duration_seconds: float


class VideoBatchRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=1000)
    negative_prompt: str = Field(default="", max_length=1000)
    count: int = Field(default=1, ge=1, le=10)
    num_frames: int = Field(default=16, ge=8, le=64)
    fps: int = Field(default=8, ge=4, le=30)
    width: int = Field(default=512, ge=256, le=1024)
    height: int = Field(default=512, ge=256, le=1024)
    num_inference_steps: int = Field(default=25, ge=1, le=100)
    guidance_scale: float = Field(default=7.5, ge=1.0, le=20.0)
    seed: int = Field(default=-1, ge=-1)
    model: Literal["svd", "animatediff"] = Field(default="svd")


class VideoBatchResponse(BaseModel):
    batch_id: str
    count: int
    queue_depth: int
    job_ids: list[str]
    ws_url: str
