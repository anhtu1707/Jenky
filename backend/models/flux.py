"""FLUX.1-schnell pipeline implementation."""
import random
import torch
from PIL import Image
from diffusers import FluxPipeline
from .base import BasePipeline


class FLUXPipeline(BasePipeline):
    """FLUX.1-schnell pipeline with memory optimization."""

    def __init__(self):
        super().__init__(
            model_id="black-forest-labs/FLUX.1-schnell",
            device="cuda" if torch.cuda.is_available() else "cpu"
        )
        self.default_size = 1024

    def load(self) -> None:
        """Load FLUX with memory optimizations."""
        print(f"Loading {self.model_id}...")

        self.pipe = FluxPipeline.from_pretrained(
            self.model_id,
            torch_dtype=torch.bfloat16 if self.device == "cuda" else torch.float32,
        ).to(self.device)

        # Memory optimizations
        if self.device == "cuda":
            self.pipe.enable_attention_slicing()
            try:
                self.pipe.enable_xformers_memory_efficient_attention()
                print("[OK] xformers enabled")
            except Exception:
                print("[WARNING] xformers not available, using standard attention")

        print(f"[OK] {self.model_id} loaded")

    def generate(
        self,
        prompt: str,
        negative_prompt: str = "",
        num_inference_steps: int = 4,  # FLUX-schnell optimized for 4 steps
        width: int = 1024,
        height: int = 1024,
        guidance_scale: float = 0.0,  # FLUX-schnell doesn't use guidance
        seed: int = -1,
    ) -> tuple[Image.Image, int]:
        """Generate image with FLUX."""
        if self.pipe is None:
            raise RuntimeError("Pipeline not loaded. Call load() first.")

        # Handle seed
        if seed == -1:
            seed = random.randint(0, 2**32 - 1)

        generator = torch.Generator(self.device).manual_seed(seed)

        # Generate (FLUX-schnell doesn't use negative_prompt or guidance_scale)
        result = self.pipe(
            prompt=prompt,
            num_inference_steps=num_inference_steps,
            width=width,
            height=height,
            generator=generator,
            guidance_scale=guidance_scale,
        )

        return result.images[0], seed
