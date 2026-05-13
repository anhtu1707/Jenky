"""Social media post management."""
from typing import List
import uuid
from datetime import datetime
from .schemas import Post, PostCreate
from database import get_engine, get_session, init_db
from database.models import Post as DBPost


class PostManager:
    """Manages social media posts."""

    def __init__(self):
        self.engine = init_db()
        self.session = get_session(self.engine)

    def create_post(self, user_id: str, post_data: PostCreate) -> Post:
        """Create a new post."""
        post_id = str(uuid.uuid4())

        # Determine status
        if post_data.scheduled_time:
            status = "scheduled"
        else:
            status = "draft"

        # Create database record
        db_post = DBPost(
            id=post_id,
            user_id=user_id,
            platform=post_data.platform,
            content=post_data.content,
            status=status,
            scheduled_time=post_data.scheduled_time,
            media_urls=",".join(post_data.media_urls) if post_data.media_urls else None
        )

        self.session.add(db_post)
        self.session.commit()
        self.session.refresh(db_post)

        # Convert to Pydantic model
        return Post(
            id=db_post.id,
            platform=db_post.platform,
            content=db_post.content,
            status=db_post.status,
            created_at=db_post.created_at,
            scheduled_time=db_post.scheduled_time,
            published_at=db_post.published_at,
            platform_post_id=db_post.platform_post_id,
            media_urls=db_post.media_urls.split(",") if db_post.media_urls else []
        )

    def get_posts(self, user_id: str, platform: str = None, status: str = None) -> List[Post]:
        """Get posts for user with optional filters."""
        query = self.session.query(DBPost).filter(DBPost.user_id == user_id)

        # Filter by platform
        if platform:
            query = query.filter(DBPost.platform == platform)

        # Filter by status
        if status:
            query = query.filter(DBPost.status == status)

        db_posts = query.all()

        # Convert to Pydantic models
        return [
            Post(
                id=p.id,
                platform=p.platform,
                content=p.content,
                status=p.status,
                created_at=p.created_at,
                scheduled_time=p.scheduled_time,
                published_at=p.published_at,
                platform_post_id=p.platform_post_id,
                media_urls=p.media_urls.split(",") if p.media_urls else []
            )
            for p in db_posts
        ]

    def get_post(self, user_id: str, post_id: str) -> Post:
        """Get specific post."""
        db_post = self.session.query(DBPost).filter(
            DBPost.user_id == user_id,
            DBPost.id == post_id
        ).first()

        if not db_post:
            return None

        return Post(
            id=db_post.id,
            platform=db_post.platform,
            content=db_post.content,
            status=db_post.status,
            created_at=db_post.created_at,
            scheduled_time=db_post.scheduled_time,
            published_at=db_post.published_at,
            platform_post_id=db_post.platform_post_id,
            media_urls=db_post.media_urls.split(",") if db_post.media_urls else []
        )

    def update_post(self, user_id: str, post_id: str, updates: dict) -> Post:
        """Update post."""
        db_post = self.session.query(DBPost).filter(
            DBPost.user_id == user_id,
            DBPost.id == post_id
        ).first()

        if not db_post:
            return None

        # Update fields
        for key, value in updates.items():
            if hasattr(db_post, key):
                if key == "media_urls" and isinstance(value, list):
                    setattr(db_post, key, ",".join(value))
                else:
                    setattr(db_post, key, value)

        self.session.commit()
        self.session.refresh(db_post)

        return Post(
            id=db_post.id,
            platform=db_post.platform,
            content=db_post.content,
            status=db_post.status,
            created_at=db_post.created_at,
            scheduled_time=db_post.scheduled_time,
            published_at=db_post.published_at,
            platform_post_id=db_post.platform_post_id,
            media_urls=db_post.media_urls.split(",") if db_post.media_urls else []
        )

    def delete_post(self, user_id: str, post_id: str) -> bool:
        """Delete post."""
        db_post = self.session.query(DBPost).filter(
            DBPost.user_id == user_id,
            DBPost.id == post_id
        ).first()

        if not db_post:
            return False

        self.session.delete(db_post)
        self.session.commit()
        return True

    async def publish_post(self, user_id: str, post_id: str, access_token: str) -> bool:
        """Publish post to platform."""
        db_post = self.session.query(DBPost).filter(
            DBPost.user_id == user_id,
            DBPost.id == post_id
        ).first()

        if not db_post:
            return False

        # Placeholder - will implement actual platform API calls
        # For now, just update status
        db_post.status = "published"
        db_post.published_at = datetime.now()
        db_post.platform_post_id = f"platform_{uuid.uuid4().hex[:8]}"

        self.session.commit()
        return True


# Global post manager instance
post_manager = PostManager()
