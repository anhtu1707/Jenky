"""Social media post management."""
from typing import List
import uuid
from datetime import datetime
from .schemas import Post, PostCreate


class PostManager:
    """Manages social media posts."""

    def __init__(self):
        self.posts = {}  # In-memory storage (will use database later)

    def create_post(self, user_id: str, post_data: PostCreate) -> Post:
        """Create a new post."""
        post_id = str(uuid.uuid4())

        # Determine status
        if post_data.scheduled_time:
            status = "scheduled"
        else:
            status = "draft"

        post = Post(
            id=post_id,
            platform=post_data.platform,
            content=post_data.content,
            status=status,
            created_at=datetime.now(),
            scheduled_time=post_data.scheduled_time,
            media_urls=post_data.media_urls
        )

        if user_id not in self.posts:
            self.posts[user_id] = []

        self.posts[user_id].append(post)
        return post

    def get_posts(self, user_id: str, platform: str = None, status: str = None) -> List[Post]:
        """Get posts for user with optional filters."""
        user_posts = self.posts.get(user_id, [])

        # Filter by platform
        if platform:
            user_posts = [p for p in user_posts if p.platform == platform]

        # Filter by status
        if status:
            user_posts = [p for p in user_posts if p.status == status]

        return user_posts

    def get_post(self, user_id: str, post_id: str) -> Post:
        """Get specific post."""
        user_posts = self.posts.get(user_id, [])
        for post in user_posts:
            if post.id == post_id:
                return post
        return None

    def update_post(self, user_id: str, post_id: str, updates: dict) -> Post:
        """Update post."""
        post = self.get_post(user_id, post_id)
        if not post:
            return None

        # Update fields
        for key, value in updates.items():
            if hasattr(post, key):
                setattr(post, key, value)

        return post

    def delete_post(self, user_id: str, post_id: str) -> bool:
        """Delete post."""
        if user_id not in self.posts:
            return False

        self.posts[user_id] = [p for p in self.posts[user_id] if p.id != post_id]
        return True

    async def publish_post(self, user_id: str, post_id: str, access_token: str) -> bool:
        """Publish post to platform."""
        post = self.get_post(user_id, post_id)
        if not post:
            return False

        # Placeholder - will implement actual platform API calls
        # For now, just update status
        post.status = "published"
        post.published_at = datetime.now()
        post.platform_post_id = f"platform_{uuid.uuid4().hex[:8]}"

        return True


# Global post manager instance
post_manager = PostManager()
