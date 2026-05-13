"""FastAPI application - Phase 2: Queue System + WebSocket."""
import os
import uuid
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from models import get_pipeline, list_models
from utils import save_image, get_vram_usage, get_device_info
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

# Load environment variables
load_dotenv()

# Configuration
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
OUTPUTS_DIR = os.getenv("OUTPUTS_DIR", "../outputs")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup
    print("🚀 Jenky Backend Starting...")
    print(f"📁 Outputs directory: {OUTPUTS_DIR}")

    device_info = get_device_info()
    if device_info["available"]:
        print(f"🎮 GPU: {device_info['device']}")
        print(f"🔧 CUDA: {device_info['cuda_version']}")
    else:
        print("⚠️  No GPU detected, using CPU (slow)")

    print(f"🤖 Available models: {', '.join(list_models())}")

    # Start queue worker
    await start_queue_worker()

    print("✓ Ready")

    yield

    # Shutdown
    print("👋 Shutting down...")
    await stop_queue_worker()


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
async def generate_batch(request: BatchRequest):
    """
    Generate N images from a single prompt (batch generation).

    Creates N jobs and adds them to the queue. Returns batch_id and WebSocket URL
    for real-time progress tracking.
    """
    try:
        # Validate model
        if request.model not in list_models():
            raise HTTPException(
                status_code=400,
                detail=f"Model '{request.model}' not found. Available: {list_models()}"
            )

        # Generate batch_id
        batch_id = str(uuid.uuid4())
        count = min(request.count, 20)  # Max 20 images per batch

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

        print(f"📦 Batch created: {batch_id[:8]}... ({count} jobs)")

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


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
