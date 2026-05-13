"""Stable Diffusion 1.5 pipeline implementation."""
import random
import torch
from PIL import Image
from diffusers import StableDiffusionPipeline
from .base import BasePipeline


class SD15Pipeline(BasePipeline):
    """Stable Diffusion 1.5 pipeline with memory optimization."""

    def __init__(self):
        super().__init__(
            model_id="runwayml/stable-diffusion-v1-5",
            device="cuda" if torch.cuda.is_available() else "cpu"
        )
        self.default_size = 512

    def load(self) -> None:
        """Load SD 1.5 with memory optimizations."""
        print(f"Loading {self.model_id}...")

        self.pipe = StableDiffusionPipeline.from_pretrained(
            self.model_id,
            torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
            safety_checker=None,  # Disable for local use
            requires_safety_checker=False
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
        num_inference_steps: int = 25,
        width: int = 512,
        height: int = 512,
        guidance_scale: float = 7.5,
        seed: int = -1,
    ) -> tuple[Image.Image, int]:
        """Generate image with SD 1.5."""
        if self.pipe is None:
            raise RuntimeError("Pipeline not loaded. Call load() first.")

        # Handle seed
        if seed == -1:
            seed = random.randint(0, 2**32 - 1)

        generator = torch.Generator(self.device).manual_seed(seed)

        # Generate
        result = self.pipe(
            prompt=prompt,
            negative_prompt=negative_prompt if negative_prompt else None,
            num_inference_steps=num_inference_steps,
            width=width,
            height=height,
            guidance_scale=guidance_scale,
            generator=generator,
        )

        return result.images[0], seed
