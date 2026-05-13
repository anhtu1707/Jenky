"""AI-powered post scheduling."""
from typing import List, Optional
from datetime import datetime, timedelta
import uuid
from .schemas import ScheduledPost, ScheduleRequest
from database import get_engine, get_session, init_db
from database.models import ScheduledPost as DBScheduledPost


class ScheduleManager:
    """Manages AI-powered post scheduling."""

    def __init__(self):
        self.engine = init_db()
        self.session = get_session(self.engine)

    def get_optimal_time(self, platform: str, user_id: str) -> datetime:
        """
        AI-powered optimal posting time calculation.

        Analyzes user's audience activity patterns to find best time.
        Placeholder implementation - will use ML model later.
        """
        now = datetime.now()

        # Placeholder logic - different optimal times per platform
        optimal_hours = {
            "facebook": 13,  # 1 PM
            "twitter": 12,   # 12 PM
            "instagram": 11, # 11 AM
            "linkedin": 10   # 10 AM
        }

        hour = optimal_hours.get(platform, 12)

        # Schedule for next occurrence of optimal hour
        optimal_time = now.replace(hour=hour, minute=0, second=0, microsecond=0)
        if optimal_time <= now:
            optimal_time += timedelta(days=1)

        return optimal_time

    def create_schedule(self, user_id: str, request: ScheduleRequest) -> ScheduledPost:
        """Create scheduled post with AI optimization."""
        post_id = str(uuid.uuid4())

        # Determine scheduled time
        if request.auto_schedule:
            scheduled_time = self.get_optimal_time(request.platform, user_id)
        else:
            scheduled_time = request.preferred_time or datetime.now() + timedelta(hours=1)

        # Create database record
        db_post = DBScheduledPost(
            id=post_id,
            user_id=user_id,
            platform=request.platform,
            content=request.content,
            scheduled_time=scheduled_time,
            status="pending"
        )

        self.session.add(db_post)
        self.session.commit()
        self.session.refresh(db_post)

        # Convert to Pydantic model
        return ScheduledPost(
            id=db_post.id,
            platform=db_post.platform,
            content=db_post.content,
            scheduled_time=db_post.scheduled_time,
            status=db_post.status,
            created_at=db_post.created_at,
            engagement_score=db_post.engagement_score
        )

    def get_scheduled_posts(self, user_id: str, platform: str = None) -> List[ScheduledPost]:
        """Get scheduled posts for user."""
        query = self.session.query(DBScheduledPost).filter(DBScheduledPost.user_id == user_id)

        if platform:
            query = query.filter(DBScheduledPost.platform == platform)

        # Sort by scheduled time
        db_posts = query.order_by(DBScheduledPost.scheduled_time).all()

        # Convert to Pydantic models
        return [
            ScheduledPost(
                id=p.id,
                platform=p.platform,
                content=p.content,
                scheduled_time=p.scheduled_time,
                status=p.status,
                created_at=p.created_at,
                engagement_score=p.engagement_score
            )
            for p in db_posts
        ]

    def get_scheduled_post(self, user_id: str, post_id: str) -> Optional[ScheduledPost]:
        """Get specific scheduled post."""
        db_post = self.session.query(DBScheduledPost).filter(
            DBScheduledPost.user_id == user_id,
            DBScheduledPost.id == post_id
        ).first()

        if not db_post:
            return None

        return ScheduledPost(
            id=db_post.id,
            platform=db_post.platform,
            content=db_post.content,
            scheduled_time=db_post.scheduled_time,
            status=db_post.status,
            created_at=db_post.created_at,
            engagement_score=db_post.engagement_score
        )

    def update_schedule(self, user_id: str, post_id: str, new_time: datetime) -> Optional[ScheduledPost]:
        """Update scheduled time."""
        db_post = self.session.query(DBScheduledPost).filter(
            DBScheduledPost.user_id == user_id,
            DBScheduledPost.id == post_id
        ).first()

        if not db_post:
            return None

        db_post.scheduled_time = new_time
        self.session.commit()
        self.session.refresh(db_post)

        return ScheduledPost(
            id=db_post.id,
            platform=db_post.platform,
            content=db_post.content,
            scheduled_time=db_post.scheduled_time,
            status=db_post.status,
            created_at=db_post.created_at,
            engagement_score=db_post.engagement_score
        )

    def delete_schedule(self, user_id: str, post_id: str) -> bool:
        """Delete scheduled post."""
        db_post = self.session.query(DBScheduledPost).filter(
            DBScheduledPost.user_id == user_id,
            DBScheduledPost.id == post_id
        ).first()

        if not db_post:
            return False

        self.session.delete(db_post)
        self.session.commit()
        return True

    async def process_due_posts(self):
        """
        Background task to process posts that are due to be published.
        Should be called periodically (e.g., every minute).
        """
        now = datetime.now()

        # Get all pending posts that are due
        due_posts = self.session.query(DBScheduledPost).filter(
            DBScheduledPost.status == "pending",
            DBScheduledPost.scheduled_time <= now
        ).all()

        for db_post in due_posts:
            # Publish post (placeholder)
            db_post.status = "posted"
            # In real implementation, call platform API here

        self.session.commit()

    def get_scheduling_suggestions(self, platform: str, user_id: str) -> List[dict]:
        """
        Get AI-powered scheduling suggestions.

        Returns list of optimal time slots with engagement predictions.
        """
        now = datetime.now()
        suggestions = []

        # Placeholder - will use ML model for real predictions
        optimal_hours = [9, 12, 15, 18, 21]

        for hour in optimal_hours:
            time_slot = now.replace(hour=hour, minute=0, second=0, microsecond=0)
            if time_slot <= now:
                time_slot += timedelta(days=1)

            suggestions.append({
                "time": time_slot,
                "engagement_score": 0.75 + (hour % 3) * 0.05,  # Placeholder score
                "reason": f"High audience activity at {hour}:00"
            })

        return suggestions


# Global schedule manager instance
schedule_manager = ScheduleManager()
