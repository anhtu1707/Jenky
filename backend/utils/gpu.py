"""GPU monitoring utilities."""
import torch
from typing import Optional


def get_vram_usage() -> dict[str, float]:
    """
    Get current VRAM usage.

    Returns:
        dict with 'allocated_gb', 'reserved_gb', 'free_gb', 'total_gb'
    """
    if not torch.cuda.is_available():
        return {
            "allocated_gb": 0.0,
            "reserved_gb": 0.0,
            "free_gb": 0.0,
            "total_gb": 0.0,
            "device": "cpu"
        }

    allocated = torch.cuda.memory_allocated() / 1024**3
    reserved = torch.cuda.memory_reserved() / 1024**3
    total = torch.cuda.get_device_properties(0).total_memory / 1024**3
    free = total - allocated

    return {
        "allocated_gb": round(allocated, 2),
        "reserved_gb": round(reserved, 2),
        "free_gb": round(free, 2),
        "total_gb": round(total, 2),
        "device": torch.cuda.get_device_name(0)
    }


def clear_cuda_cache() -> None:
    """Clear CUDA cache to free up memory."""
    if torch.cuda.is_available():
        torch.cuda.empty_cache()


def get_device_info() -> dict[str, any]:
    """Get GPU device information."""
    if not torch.cuda.is_available():
        return {
            "available": False,
            "device": "cpu",
            "count": 0
        }

    return {
        "available": True,
        "device": torch.cuda.get_device_name(0),
        "count": torch.cuda.device_count(),
        "cuda_version": torch.version.cuda,
        "pytorch_version": torch.__version__
    }
