"""Stable Diffusion XL pipeline implementation."""
import random
import torch
from PIL import Image
from diffusers import StableDiffusionXLPipeline
from .base import BasePipeline


class SDXLPipeline(BasePipeline):
    """Stable Diffusion XL pipeline with memory optimization."""

    def __init__(self):
        super().__init__(
            model_id="stabilityai/stable-diffusion-xl-base-1.0",
            device="cuda" if torch.cuda.is_available() else "cpu"
        )
        self.default_size = 1024

    def load(self) -> None:
        """Load SDXL with memory optimizations."""
        print(f"Loading {self.model_id}...")

        self.pipe = StableDiffusionXLPipeline.from_pretrained(
            self.model_id,
            torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
            use_safetensors=True,
            variant="fp16" if self.device == "cuda" else None,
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
        width: int = 1024,
        height: int = 1024,
        guidance_scale: float = 7.5,
        seed: int = -1,
    ) -> tuple[Image.Image, int]:
        """Generate image with SDXL."""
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
