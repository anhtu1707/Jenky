"""Structured logging utilities."""
import logging
import sys
from typing import Optional
from datetime import datetime


class StructuredLogger:
    """Structured logger with context support."""

    def __init__(self, name: str = "jenky"):
        self.logger = logging.getLogger(name)
        self.logger.setLevel(logging.INFO)

        # Console handler with custom formatter
        if not self.logger.handlers:
            handler = logging.StreamHandler(sys.stdout)
            handler.setLevel(logging.INFO)
            formatter = StructuredFormatter()
            handler.setFormatter(formatter)
            self.logger.addHandler(handler)

    def info(self, message: str, **context):
        """Log info message with context."""
        self._log(logging.INFO, message, context)

    def warning(self, message: str, **context):
        """Log warning message with context."""
        self._log(logging.WARNING, message, context)

    def error(self, message: str, **context):
        """Log error message with context."""
        self._log(logging.ERROR, message, context)

    def debug(self, message: str, **context):
        """Log debug message with context."""
        self._log(logging.DEBUG, message, context)

    def _log(self, level: int, message: str, context: dict):
        """Internal log method with context."""
        extra = {"context": context} if context else {}
        self.logger.log(level, message, extra=extra)


class StructuredFormatter(logging.Formatter):
    """Custom formatter for structured logs."""

    # Log level emojis
    LEVEL_EMOJI = {
        "DEBUG": "🔍",
        "INFO": "ℹ️",
        "WARNING": "⚠️",
        "ERROR": "❌",
        "CRITICAL": "🚨",
    }

    def format(self, record: logging.LogRecord) -> str:
        """Format log record with structure."""
        # Timestamp
        timestamp = datetime.fromtimestamp(record.created).strftime("%H:%M:%S")

        # Level with emoji
        level = record.levelname
        emoji = self.LEVEL_EMOJI.get(level, "•")

        # Base message
        message = record.getMessage()

        # Context (if available)
        context = getattr(record, "context", {})
        context_str = ""
        if context:
            context_parts = [f"{k}={v}" for k, v in context.items()]
            context_str = f" [{', '.join(context_parts)}]"

        return f"{timestamp} {emoji}  {message}{context_str}"


# Global logger instance
logger = StructuredLogger()
