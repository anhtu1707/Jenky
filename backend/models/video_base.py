"""Video generation pipeline base class."""
import torch
import numpy as np
from PIL import Image
from typing import Tuple, List
import random


class BaseVideoPipeline:
    """Base class for video generation pipelines."""

    def __init__(self):
        self.pipe = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"

    def generate(
        self,
        prompt: str,
        negative_prompt: str = "",
        num_frames: int = 16,
        fps: int = 8,
        width: int = 512,
        height: int = 512,
        num_inference_steps: int = 25,
        guidance_scale: float = 7.5,
        seed: int = -1,
    ) -> Tuple[List[Image.Image], int]:
        """
        Generate video frames.

        Returns:
            Tuple of (frames, seed_used)
        """
        raise NotImplementedError("Subclasses must implement generate()")

    def _set_seed(self, seed: int) -> int:
        """Set random seed for reproducibility."""
        if seed == -1:
            seed = random.randint(0, 2**32 - 1)

        torch.manual_seed(seed)
        np.random.seed(seed)
        random.seed(seed)

        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(seed)

        return seed

    def save_video(
        self,
        frames: List[Image.Image],
        output_path: str,
        fps: int = 8
    ) -> str:
        """
        Save frames as video file.

        Args:
            frames: List of PIL Images
            output_path: Path to save video (without extension)
            fps: Frames per second

        Returns:
            Path to saved video file
        """
        try:
            import cv2
        except ImportError:
            raise ImportError("opencv-python required for video export. Install: pip install opencv-python")

        # Convert PIL images to numpy arrays
        frame_arrays = [np.array(frame) for frame in frames]

        # Get dimensions from first frame
        height, width = frame_arrays[0].shape[:2]

        # Create video writer
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        video_path = f"{output_path}.mp4"
        out = cv2.VideoWriter(video_path, fourcc, fps, (width, height))

        # Write frames
        for frame in frame_arrays:
            # Convert RGB to BGR for OpenCV
            frame_bgr = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)
            out.write(frame_bgr)

        out.release()
        return video_path
