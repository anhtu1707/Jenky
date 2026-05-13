"""FastAPI application - Phase 6: Polish & Optimization."""
import os
import uuid
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from models import get_pipeline, list_models
from models.video_pipelines import SVDPipeline, AnimateDiffPipeline
from utils import save_image, get_vram_usage, get_device_info, validate_generation_request, rate_limiter, logger
from core import (
    GenerationJob,
    BatchRequest,
    BatchResponse,
    QueueStatusResponse,
    job_queue,
    start_queue_worker,
    stop_queue_worker,
    get_queue_size,
    ws_manager,
)
from core.video_schemas import (
    VideoGenerationRequest,
    VideoGenerationResponse,
    VideoBatchRequest,
    VideoBatchResponse,
)
from social import (
    auth_manager,
    post_manager,
    schedule_manager,
    ai_assistant,
    PlatformConnection,
    PostCreate,
    Post,
    ScheduleRequest,
    ScheduledPost,
    AIAssistantRequest,
    AIAssistantResponse,
)

# Load environment variables
load_dotenv()

# Configuration
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
OUTPUTS_DIR = os.getenv("OUTPUTS_DIR", "../outputs")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup
    logger.info("Jenky Backend Starting...")
    logger.info(f"Outputs directory: {OUTPUTS_DIR}")

    device_info = get_device_info()
    if device_info["available"]:
        logger.info("GPU detected", device=device_info['device'], cuda=device_info['cuda_version'])
    else:
        logger.warning("No GPU detected, using CPU (slow)")

    models = list_models()
    logger.info(f"Available models: {', '.join(models)}", model_count=len(models))

    # Start queue worker
    await start_queue_worker()
    logger.info("Queue worker started")

    logger.info("Backend ready")

    yield

    # Shutdown
    logger.info("Shutting down...")
    await stop_queue_worker()
    logger.info("Shutdown complete")


# FastAPI app
app = FastAPI(
    title="Jenky API",
    description="Local AI Image Generation Platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request/Response models
class SingleGenerationRequest(BaseModel):
    prompt: str
    negative_prompt: str = ""
    steps: int = 25
    width: int = 512
    height: int = 512
    guidance_scale: float = 7.5
    seed: int = -1
    model: str = "sd15"


class SingleGenerationResponse(BaseModel):
    success: bool
    filepath: str
    seed: int
    model: str


class HealthResponse(BaseModel):
    status: str
    gpu: dict
    models: list[str]


# Endpoints
@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint with GPU status."""
    return HealthResponse(
        status="healthy",
        gpu=get_vram_usage(),
        models=list_models()
    )


@app.post("/generate/single", response_model=SingleGenerationResponse)
async def generate_single(request: SingleGenerationRequest):
    """
    Generate a single image (for testing Phase 1).

    This endpoint will be replaced by /generate/batch in Phase 2.
    """
    try:
        # Validate input
        validate_generation_request(
            prompt=request.prompt,
            negative_prompt=request.negative_prompt,
            steps=request.steps,
            width=request.width,
            height=request.height,
            guidance_scale=request.guidance_scale,
            count=1
        )

        # Validate model
        if request.model not in list_models():
            raise HTTPException(
                status_code=400,
                detail=f"Model '{request.model}' not found. Available: {list_models()}"
            )

        # Get pipeline
        pipeline = get_pipeline(request.model)

        # Generate image
        image, seed_used = pipeline.generate(
            prompt=request.prompt,
            negative_prompt=request.negative_prompt,
            num_inference_steps=request.steps,
            width=request.width,
            height=request.height,
            guidance_scale=request.guidance_scale,
            seed=request.seed,
        )

        # Save image
        filepath = save_image(
            image=image,
            batch_id="single",
            index=1,
            prompt=request.prompt,
            seed=seed_used,
            model=request.model,
            steps=request.steps,
            width=request.width,
            height=request.height,
            outputs_dir=OUTPUTS_DIR
        )

        return SingleGenerationResponse(
            success=True,
            filepath=filepath,
            seed=seed_used,
            model=request.model
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/models/list")
async def get_models():
    """List all available models."""
    return {"models": list_models()}


@app.post("/generate/batch", response_model=BatchResponse)
async def generate_batch(request: BatchRequest, http_request: Request):
    """
    Generate N images from a single prompt (batch generation).

    Creates N jobs and adds them to the queue. Returns batch_id and WebSocket URL
    for real-time progress tracking.
    """
    try:
        # Check rate limit
        rate_limiter.check_limit(http_request)

        # Validate input
        validate_generation_request(
            prompt=request.prompt,
            negative_prompt=request.negative_prompt,
            steps=request.steps,
            width=request.width,
            height=request.height,
            guidance_scale=request.guidance_scale,
            count=request.count
        )

        # Validate model
        if request.model not in list_models():
            raise HTTPException(
                status_code=400,
                detail=f"Model '{request.model}' not found. Available: {list_models()}"
            )

        # Generate batch_id
        batch_id = str(uuid.uuid4())
        count = request.count  # Already validated

        # Register batch for rate limiting
        rate_limiter.add_batch(http_request, batch_id)

        # Create jobs
        job_ids = []
        for i in range(1, count + 1):
            job_id = str(uuid.uuid4())
            job = GenerationJob(
                job_id=job_id,
                batch_id=batch_id,
                index=i,
                total=count,
                prompt=request.prompt,
                negative_prompt=request.negative_prompt,
                steps=request.steps,
                width=request.width,
                height=request.height,
                guidance_scale=request.guidance_scale,
                seed=request.seed,
                model=request.model,
            )
            await job_queue.put(job)
            job_ids.append(job_id)

        logger.info("Batch created", batch_id=batch_id[:8], count=count, model=request.model)

        return BatchResponse(
            batch_id=batch_id,
            count=count,
            queue_depth=get_queue_size(),
            job_ids=job_ids,
            ws_url=f"ws://localhost:8000/ws/{batch_id}"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/queue/status", response_model=QueueStatusResponse)
async def queue_status():
    """Get current queue status."""
    return QueueStatusResponse(
        pending_jobs=get_queue_size()
    )


@app.websocket("/ws/{batch_id}")
async def websocket_endpoint(websocket: WebSocket, batch_id: str):
    """
    WebSocket endpoint for real-time batch progress updates.

    Client connects with batch_id to receive events:
    - "processing": Job started
    - "done": Job completed with image
    - "error": Job failed with error message
    """
    await ws_manager.connect(batch_id, websocket)
    try:
        # Keep connection alive
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(batch_id)


# Video Generation Endpoints

# Initialize video pipelines
video_pipelines = {
    "svd": SVDPipeline(),
    "animatediff": AnimateDiffPipeline(),
}


@app.post("/video/generate/single", response_model=VideoGenerationResponse)
async def generate_video_single(request: VideoGenerationRequest):
    """
    Generate a single video (for testing).

    Note: Currently returns placeholder video.
    Real video generation requires additional dependencies.
    """
    try:
        # Get video pipeline
        if request.model not in video_pipelines:
            raise HTTPException(
                status_code=400,
                detail=f"Model '{request.model}' not found. Available: {list(video_pipelines.keys())}"
            )

        pipeline = video_pipelines[request.model]

        # Generate video frames
        frames, seed_used = pipeline.generate(
            prompt=request.prompt,
            negative_prompt=request.negative_prompt,
            num_frames=request.num_frames,
            fps=request.fps,
            width=request.width,
            height=request.height,
            num_inference_steps=request.num_inference_steps,
            guidance_scale=request.guidance_scale,
            seed=request.seed,
        )

        # Save video
        batch_id = "single_video"
        output_path = os.path.join(OUTPUTS_DIR, f"{batch_id}_{seed_used}")
        os.makedirs(OUTPUTS_DIR, exist_ok=True)

        filepath = pipeline.save_video(frames, output_path, fps=request.fps)
        duration = request.num_frames / request.fps

        logger.info("Video generated", model=request.model, frames=request.num_frames, seed=seed_used)

        return VideoGenerationResponse(
            success=True,
            filepath=filepath,
            seed=seed_used,
            model=request.model,
            num_frames=request.num_frames,
            fps=request.fps,
            duration_seconds=duration
        )

    except Exception as e:
        logger.error("Video generation failed", error=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/video/models/list")
async def get_video_models():
    """List all available video models."""
    return {"models": list(video_pipelines.keys())}


# Social Media Management Endpoints

@app.get("/social/auth/{platform}")
async def get_auth_url(platform: str):
    """Get OAuth authorization URL for social media platform."""
    try:
        redirect_uri = "http://localhost:3000/auth/callback"
        auth_url = auth_manager.get_auth_url(platform, redirect_uri)
        return {"auth_url": auth_url, "platform": platform}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/social/auth/{platform}/callback")
async def auth_callback(platform: str, code: str):
    """Handle OAuth callback and exchange code for token."""
    try:
        redirect_uri = "http://localhost:3000/auth/callback"
        token_data = await auth_manager.exchange_code_for_token(platform, code, redirect_uri)

        # Store connection (using "default_user" for now - will add user auth later)
        user_id = "default_user"
        auth_manager.store_connection(user_id, platform, token_data)

        return {"success": True, "platform": platform}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/social/connections")
async def get_connections():
    """Get all connected social media platforms."""
    user_id = "default_user"
    connections = []

    for platform in ["facebook", "twitter", "instagram", "linkedin"]:
        conn = auth_manager.get_connection(user_id, platform)
        connections.append(PlatformConnection(
            platform=platform,
            connected=conn is not None,
            username=None  # Will add username from platform API later
        ))

    return {"connections": connections}


@app.post("/social/posts", response_model=Post)
async def create_post(post_data: PostCreate):
    """Create a new social media post."""
    user_id = "default_user"
    post = post_manager.create_post(user_id, post_data)
    return post


@app.get("/social/posts")
async def get_posts(platform: str = None, status: str = None):
    """Get all posts with optional filters."""
    user_id = "default_user"
    posts = post_manager.get_posts(user_id, platform, status)
    return {"posts": posts}


@app.get("/social/posts/{post_id}", response_model=Post)
async def get_post(post_id: str):
    """Get specific post."""
    user_id = "default_user"
    post = post_manager.get_post(user_id, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@app.put("/social/posts/{post_id}", response_model=Post)
async def update_post(post_id: str, updates: dict):
    """Update post."""
    user_id = "default_user"
    post = post_manager.update_post(user_id, post_id, updates)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@app.delete("/social/posts/{post_id}")
async def delete_post(post_id: str):
    """Delete post."""
    user_id = "default_user"
    success = post_manager.delete_post(user_id, post_id)
    if not success:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"success": True}


@app.post("/social/posts/{post_id}/publish")
async def publish_post(post_id: str):
    """Publish post to platform."""
    user_id = "default_user"
    post = post_manager.get_post(user_id, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Get access token
    conn = auth_manager.get_connection(user_id, post.platform)
    if not conn:
        raise HTTPException(status_code=400, detail=f"Platform {post.platform} not connected")

    success = await post_manager.publish_post(user_id, post_id, conn["access_token"])
    return {"success": success}


@app.post("/social/schedule", response_model=ScheduledPost)
async def create_schedule(request: ScheduleRequest):
    """Create scheduled post with AI optimization."""
    user_id = "default_user"
    scheduled_post = schedule_manager.create_schedule(user_id, request)
    return scheduled_post


@app.get("/social/schedule")
async def get_scheduled_posts(platform: str = None):
    """Get all scheduled posts."""
    user_id = "default_user"
    posts = schedule_manager.get_scheduled_posts(user_id, platform)
    return {"scheduled_posts": posts}


@app.get("/social/schedule/suggestions")
async def get_scheduling_suggestions(platform: str):
    """Get AI-powered scheduling suggestions."""
    user_id = "default_user"
    suggestions = schedule_manager.get_scheduling_suggestions(platform, user_id)
    return {"suggestions": suggestions}


@app.delete("/social/schedule/{post_id}")
async def delete_scheduled_post(post_id: str):
    """Delete scheduled post."""
    user_id = "default_user"
    success = schedule_manager.delete_schedule(user_id, post_id)
    if not success:
        raise HTTPException(status_code=404, detail="Scheduled post not found")
    return {"success": True}


@app.post("/social/assistant", response_model=AIAssistantResponse)
async def chat_with_assistant(request: AIAssistantRequest):
    """Chat with AI assistant."""
    user_id = "default_user"
    response = await ai_assistant.process_message(user_id, request.message, request.context)
    return AIAssistantResponse(**response)


@app.get("/social/assistant/tools")
async def get_assistant_tools():
    """Get available AI assistant tools."""
    tools = ai_assistant.get_available_tools()
    return {"tools": tools}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
