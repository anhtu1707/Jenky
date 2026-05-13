"""File storage utilities for generated images."""
import os
import json
from datetime import datetime
from pathlib import Path
from PIL import Image


def save_image(
    image: Image.Image,
    batch_id: str,
    index: int,
    prompt: str,
    seed: int,
    model: str,
    steps: int,
    width: int,
    height: int,
    outputs_dir: str = "../outputs"
) -> str:
    """
    Save generated image with metadata.

    Args:
        image: PIL Image to save
        batch_id: Batch identifier
        index: Image index in batch
        prompt: Generation prompt
        seed: Seed used
        model: Model name
        steps: Inference steps
        width: Image width
        height: Image height
        outputs_dir: Output directory path

    Returns:
        str: Path to saved image file
    """
    # Create outputs directory if not exists
    outputs_path = Path(outputs_dir)
    outputs_path.mkdir(parents=True, exist_ok=True)

    # Generate filename: batch_id_index_timestamp.png
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{batch_id}_{index}_{timestamp}.png"
    filepath = outputs_path / filename

    # Save image
    image.save(filepath, format="PNG")

    # Save metadata JSON
    metadata = {
        "batch_id": batch_id,
        "index": index,
        "prompt": prompt,
        "seed": seed,
        "model": model,
        "steps": steps,
        "width": width,
        "height": height,
        "timestamp": timestamp,
        "filename": filename
    }

    metadata_path = outputs_path / f"{batch_id}_{index}_{timestamp}.json"
    with open(metadata_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)

    return str(filepath)


def get_output_path(outputs_dir: str = "../outputs") -> Path:
    """Get outputs directory path, create if not exists."""
    path = Path(outputs_dir)
    path.mkdir(parents=True, exist_ok=True)
    return path
