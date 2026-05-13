"""Input validation utilities."""
from fastapi import HTTPException


# Validation limits
MAX_PROMPT_LENGTH = 1000
MAX_NEGATIVE_PROMPT_LENGTH = 500
MIN_STEPS = 1
MAX_STEPS = 100
MIN_DIMENSION = 256
MAX_DIMENSION = 2048
MIN_BATCH_COUNT = 1
MAX_BATCH_COUNT = 20
MIN_GUIDANCE_SCALE = 1.0
MAX_GUIDANCE_SCALE = 20.0


def validate_prompt(prompt: str, field_name: str = "prompt") -> None:
    """Validate prompt length."""
    if not prompt or not prompt.strip():
        raise HTTPException(
            status_code=400,
            detail=f"{field_name} cannot be empty"
        )

    if len(prompt) > MAX_PROMPT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"{field_name} too long (max {MAX_PROMPT_LENGTH} characters)"
        )


def validate_negative_prompt(negative_prompt: str) -> None:
    """Validate negative prompt length."""
    if len(negative_prompt) > MAX_NEGATIVE_PROMPT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"negative_prompt too long (max {MAX_NEGATIVE_PROMPT_LENGTH} characters)"
        )


def validate_steps(steps: int) -> None:
    """Validate inference steps."""
    if steps < MIN_STEPS or steps > MAX_STEPS:
        raise HTTPException(
            status_code=400,
            detail=f"steps must be between {MIN_STEPS} and {MAX_STEPS}"
        )


def validate_dimensions(width: int, height: int) -> None:
    """Validate image dimensions."""
    if width < MIN_DIMENSION or width > MAX_DIMENSION:
        raise HTTPException(
            status_code=400,
            detail=f"width must be between {MIN_DIMENSION} and {MAX_DIMENSION}"
        )

    if height < MIN_DIMENSION or height > MAX_DIMENSION:
        raise HTTPException(
            status_code=400,
            detail=f"height must be between {MIN_DIMENSION} and {MAX_DIMENSION}"
        )

    # Dimensions should be multiples of 8 (SD requirement)
    if width % 8 != 0:
        raise HTTPException(
            status_code=400,
            detail=f"width must be a multiple of 8 (got {width})"
        )

    if height % 8 != 0:
        raise HTTPException(
            status_code=400,
            detail=f"height must be a multiple of 8 (got {height})"
        )


def validate_batch_count(count: int) -> None:
    """Validate batch count."""
    if count < MIN_BATCH_COUNT or count > MAX_BATCH_COUNT:
        raise HTTPException(
            status_code=400,
            detail=f"count must be between {MIN_BATCH_COUNT} and {MAX_BATCH_COUNT}"
        )


def validate_guidance_scale(guidance_scale: float) -> None:
    """Validate guidance scale."""
    if guidance_scale < MIN_GUIDANCE_SCALE or guidance_scale > MAX_GUIDANCE_SCALE:
        raise HTTPException(
            status_code=400,
            detail=f"guidance_scale must be between {MIN_GUIDANCE_SCALE} and {MAX_GUIDANCE_SCALE}"
        )


def validate_generation_request(
    prompt: str,
    negative_prompt: str,
    steps: int,
    width: int,
    height: int,
    guidance_scale: float,
    count: int = 1
) -> None:
    """Validate all generation request parameters."""
    validate_prompt(prompt)
    validate_negative_prompt(negative_prompt)
    validate_steps(steps)
    validate_dimensions(width, height)
    validate_guidance_scale(guidance_scale)
    validate_batch_count(count)
