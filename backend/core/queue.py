"""Queue system for sequential job processing."""
import asyncio
import io
import base64
from concurrent.futures import ThreadPoolExecutor
from typing import Optional

from models import get_pipeline
from utils import save_image, logger
from .schemas import GenerationJob, JobResult
from .websocket import ws_manager


# Global queue and executor
job_queue: asyncio.Queue[GenerationJob] = asyncio.Queue()
executor = ThreadPoolExecutor(max_workers=1)  # Single worker for sequential GPU execution
_worker_task: Optional[asyncio.Task] = None
_shutdown_requested = False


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
    Supports graceful shutdown - finishes current job before exiting.
    """
    global _shutdown_requested
    loop = asyncio.get_event_loop()
    logger.info("Queue worker started, waiting for jobs...")

    while not _shutdown_requested:
        try:
            # Wait for next job with timeout to check shutdown flag
            job = await asyncio.wait_for(job_queue.get(), timeout=1.0)
        except asyncio.TimeoutError:
            # No job available, check shutdown flag and continue
            continue

        logger.info("Processing job",
                   batch_id=job.batch_id[:8],
                   index=job.index,
                   total=job.total,
                   model=job.model)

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
            logger.info("Job completed",
                       batch_id=result.batch_id[:8],
                       index=result.index,
                       total=result.total,
                       seed=result.seed_used)
        else:
            event_data["error"] = result.error
            logger.error("Job failed",
                        batch_id=result.batch_id[:8],
                        index=result.index,
                        total=result.total,
                        error=result.error)

        await ws_manager.send_event(job.batch_id, event_data)

        # Mark task as done
        job_queue.task_done()

    logger.info("Queue worker exiting gracefully")


async def start_queue_worker():
    """Start the queue worker task."""
    global _worker_task
    if _worker_task is None:
        _worker_task = asyncio.create_task(queue_worker())


async def stop_queue_worker():
    """Stop the queue worker task gracefully."""
    global _worker_task, _shutdown_requested
    if _worker_task:
        logger.info("Graceful shutdown requested, finishing current job...")
        _shutdown_requested = True

        # Wait for worker to finish current job
        try:
            await asyncio.wait_for(_worker_task, timeout=300.0)  # 5 minute timeout
            logger.info("Queue worker stopped gracefully")
        except asyncio.TimeoutError:
            logger.warning("Queue worker timeout, forcing shutdown")
            _worker_task.cancel()
            try:
                await _worker_task
            except asyncio.CancelledError:
                pass

        _worker_task = None
        _shutdown_requested = False

        # Shutdown executor
        executor.shutdown(wait=True)
        logger.info("Executor shutdown complete")


def get_queue_size() -> int:
    """Get current queue depth."""
    return job_queue.qsize()
