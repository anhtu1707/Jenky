"""Queue system for sequential job processing."""
import asyncio
import io
import base64
from concurrent.futures import ThreadPoolExecutor
from typing import Optional

from models import get_pipeline
from utils import save_image
from .schemas import GenerationJob, JobResult
from .websocket import ws_manager


# Global queue and executor
job_queue: asyncio.Queue[GenerationJob] = asyncio.Queue()
executor = ThreadPoolExecutor(max_workers=1)  # Single worker for sequential GPU execution
_worker_task: Optional[asyncio.Task] = None


def run_generation(job: GenerationJob) -> JobResult:
    """
    Run generation in ThreadPoolExecutor (blocking is OK in thread).

    This function runs in a separate thread to avoid blocking the event loop.
    """
    import torch
    import random

    try:
        # Get pipeline
        pipeline = get_pipeline(job.model)

        # Generate image
        image, seed_used = pipeline.generate(
            prompt=job.prompt,
            negative_prompt=job.negative_prompt,
            num_inference_steps=job.steps,
            width=job.width,
            height=job.height,
            guidance_scale=job.guidance_scale,
            seed=job.seed,
        )

        # Convert to base64
        buf = io.BytesIO()
        image.save(buf, format="PNG")
        img_b64 = base64.b64encode(buf.getvalue()).decode()

        # Save to disk
        save_image(
            image=image,
            batch_id=job.batch_id,
            index=job.index,
            prompt=job.prompt,
            seed=seed_used,
            model=job.model,
            steps=job.steps,
            width=job.width,
            height=job.height,
        )

        return JobResult(
            job_id=job.job_id,
            batch_id=job.batch_id,
            index=job.index,
            total=job.total,
            status="done",
            image_b64=img_b64,
            seed_used=seed_used,
        )

    except torch.cuda.OutOfMemoryError as e:
        torch.cuda.empty_cache()
        return JobResult(
            job_id=job.job_id,
            batch_id=job.batch_id,
            index=job.index,
            total=job.total,
            status="error",
            error=f"GPU out of memory. Try reducing image size or steps. ({str(e)})",
        )

    except Exception as e:
        return JobResult(
            job_id=job.job_id,
            batch_id=job.batch_id,
            index=job.index,
            total=job.total,
            status="error",
            error=str(e),
        )


async def queue_worker():
    """
    Process jobs from queue sequentially.

    This runs forever in the background, processing one job at a time.
    """
    loop = asyncio.get_event_loop()
    print("🔄 Queue worker started, waiting for jobs...")

    while True:
        # Wait for next job (blocks until available)
        job = await job_queue.get()

        print(f"⚙️  Processing job {job.index}/{job.total} (batch: {job.batch_id[:8]}...)")

        # Send "processing" event
        await ws_manager.send_event(job.batch_id, {
            "event": "processing",
            "job_id": job.job_id,
            "batch_id": job.batch_id,
            "index": job.index,
            "total": job.total,
            "queue_position": job_queue.qsize(),
        })

        # Run generation in executor (non-blocking)
        result = await loop.run_in_executor(executor, run_generation, job)

        # Send result event
        event_data = {
            "event": result.status,
            "job_id": result.job_id,
            "batch_id": result.batch_id,
            "index": result.index,
            "total": result.total,
            "is_last": result.index == result.total,
        }

        if result.status == "done":
            event_data["image"] = result.image_b64
            event_data["seed"] = result.seed_used
            print(f"✓ Job {result.index}/{result.total} completed (seed: {result.seed_used})")
        else:
            event_data["error"] = result.error
            print(f"✗ Job {result.index}/{result.total} failed: {result.error}")

        await ws_manager.send_event(job.batch_id, event_data)

        # Mark task as done
        job_queue.task_done()


async def start_queue_worker():
    """Start the queue worker task."""
    global _worker_task
    if _worker_task is None:
        _worker_task = asyncio.create_task(queue_worker())
        print("✓ Queue worker task created")


async def stop_queue_worker():
    """Stop the queue worker task."""
    global _worker_task
    if _worker_task:
        _worker_task.cancel()
        try:
            await _worker_task
        except asyncio.CancelledError:
            pass
        _worker_task = None
        print("✓ Queue worker stopped")


def get_queue_size() -> int:
    """Get current queue depth."""
    return job_queue.qsize()
