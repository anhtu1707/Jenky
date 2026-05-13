"""Models package initialization."""
from .base import BasePipeline, register_pipeline, get_pipeline, list_models
from .sd15 import SD15Pipeline
from .sdxl import SDXLPipeline

# Register available models
register_pipeline("sd15", SD15Pipeline())
register_pipeline("sdxl", SDXLPipeline())

# FLUX temporarily disabled due to diffusers version compatibility
# from .flux import FLUXPipeline
# register_pipeline("flux", FLUXPipeline())

__all__ = [
    "BasePipeline",
    "register_pipeline",
    "get_pipeline",
    "list_models",
    "SD15Pipeline",
    "SDXLPipeline",
]
