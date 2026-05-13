"""Rate limiting utilities."""
import time
from collections import defaultdict
from typing import Dict, Tuple
from fastapi import HTTPException, Request


# Rate limiting configuration
MAX_CONCURRENT_BATCHES_PER_IP = 3
RATE_LIMIT_WINDOW = 60  # seconds


class RateLimiter:
    """Simple in-memory rate limiter for batch generation."""

    def __init__(self):
        # Track active batches per IP: {ip: [(batch_id, timestamp), ...]}
        self.active_batches: Dict[str, list[Tuple[str, float]]] = defaultdict(list)

    def _cleanup_expired(self, ip: str) -> None:
        """Remove expired batch entries (older than RATE_LIMIT_WINDOW)."""
        current_time = time.time()
        self.active_batches[ip] = [
            (batch_id, timestamp)
            for batch_id, timestamp in self.active_batches[ip]
            if current_time - timestamp < RATE_LIMIT_WINDOW
        ]

    def check_limit(self, request: Request) -> None:
        """
        Check if IP has exceeded rate limit.

        Raises HTTPException if limit exceeded.
        """
        # Get client IP
        ip = request.client.host if request.client else "unknown"

        # Cleanup expired entries
        self._cleanup_expired(ip)

        # Check limit
        active_count = len(self.active_batches[ip])
        if active_count >= MAX_CONCURRENT_BATCHES_PER_IP:
            raise HTTPException(
                status_code=429,
                detail=f"Rate limit exceeded. Maximum {MAX_CONCURRENT_BATCHES_PER_IP} concurrent batches per IP. Try again in {RATE_LIMIT_WINDOW} seconds."
            )

    def add_batch(self, request: Request, batch_id: str) -> None:
        """Register a new batch for rate limiting."""
        ip = request.client.host if request.client else "unknown"
        current_time = time.time()
        self.active_batches[ip].append((batch_id, current_time))

    def remove_batch(self, request: Request, batch_id: str) -> None:
        """Remove a completed batch from rate limiting."""
        ip = request.client.host if request.client else "unknown"
        self.active_batches[ip] = [
            (bid, timestamp)
            for bid, timestamp in self.active_batches[ip]
            if bid != batch_id
        ]

    def get_active_count(self, request: Request) -> int:
        """Get number of active batches for this IP."""
        ip = request.client.host if request.client else "unknown"
        self._cleanup_expired(ip)
        return len(self.active_batches[ip])


# Global rate limiter instance
rate_limiter = RateLimiter()
