"""Social media platform authentication."""
from fastapi import HTTPException
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

# Platform credentials (from .env)
FACEBOOK_APP_ID = os.getenv("FACEBOOK_APP_ID", "")
FACEBOOK_APP_SECRET = os.getenv("FACEBOOK_APP_SECRET", "")
TWITTER_API_KEY = os.getenv("TWITTER_API_KEY", "")
TWITTER_API_SECRET = os.getenv("TWITTER_API_SECRET", "")
INSTAGRAM_CLIENT_ID = os.getenv("INSTAGRAM_CLIENT_ID", "")
INSTAGRAM_CLIENT_SECRET = os.getenv("INSTAGRAM_CLIENT_SECRET", "")
LINKEDIN_CLIENT_ID = os.getenv("LINKEDIN_CLIENT_ID", "")
LINKEDIN_CLIENT_SECRET = os.getenv("LINKEDIN_CLIENT_SECRET", "")


class SocialAuthManager:
    """Manages OAuth authentication for social media platforms."""

    def __init__(self):
        self.connections = {}

    def get_auth_url(self, platform: str, redirect_uri: str) -> str:
        """Generate OAuth authorization URL for platform."""
        if platform == "facebook":
            return self._get_facebook_auth_url(redirect_uri)
        elif platform == "twitter":
            return self._get_twitter_auth_url(redirect_uri)
        elif platform == "instagram":
            return self._get_instagram_auth_url(redirect_uri)
        elif platform == "linkedin":
            return self._get_linkedin_auth_url(redirect_uri)
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported platform: {platform}")

    def _get_facebook_auth_url(self, redirect_uri: str) -> str:
        """Facebook OAuth URL."""
        if not FACEBOOK_APP_ID:
            raise HTTPException(status_code=500, detail="Facebook credentials not configured")

        scope = "pages_manage_posts,pages_read_engagement"
        return f"https://www.facebook.com/v18.0/dialog/oauth?client_id={FACEBOOK_APP_ID}&redirect_uri={redirect_uri}&scope={scope}"

    def _get_twitter_auth_url(self, redirect_uri: str) -> str:
        """Twitter OAuth URL."""
        if not TWITTER_API_KEY:
            raise HTTPException(status_code=500, detail="Twitter credentials not configured")

        # Twitter OAuth 2.0
        scope = "tweet.read tweet.write users.read"
        return f"https://twitter.com/i/oauth2/authorize?response_type=code&client_id={TWITTER_API_KEY}&redirect_uri={redirect_uri}&scope={scope}&state=state123"

    def _get_instagram_auth_url(self, redirect_uri: str) -> str:
        """Instagram OAuth URL."""
        if not INSTAGRAM_CLIENT_ID:
            raise HTTPException(status_code=500, detail="Instagram credentials not configured")

        scope = "user_profile,user_media"
        return f"https://api.instagram.com/oauth/authorize?client_id={INSTAGRAM_CLIENT_ID}&redirect_uri={redirect_uri}&scope={scope}&response_type=code"

    def _get_linkedin_auth_url(self, redirect_uri: str) -> str:
        """LinkedIn OAuth URL."""
        if not LINKEDIN_CLIENT_ID:
            raise HTTPException(status_code=500, detail="LinkedIn credentials not configured")

        scope = "w_member_social"
        return f"https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id={LINKEDIN_CLIENT_ID}&redirect_uri={redirect_uri}&scope={scope}"

    async def exchange_code_for_token(self, platform: str, code: str, redirect_uri: str) -> dict:
        """Exchange authorization code for access token."""
        # Placeholder - will implement actual OAuth token exchange
        return {
            "access_token": "placeholder_token",
            "expires_in": 3600,
            "platform": platform
        }

    def store_connection(self, user_id: str, platform: str, token_data: dict):
        """Store platform connection for user."""
        if user_id not in self.connections:
            self.connections[user_id] = {}

        self.connections[user_id][platform] = {
            "access_token": token_data["access_token"],
            "expires_in": token_data.get("expires_in"),
            "connected": True
        }

    def get_connection(self, user_id: str, platform: str) -> Optional[dict]:
        """Get stored connection for user and platform."""
        return self.connections.get(user_id, {}).get(platform)

    def disconnect(self, user_id: str, platform: str):
        """Disconnect platform for user."""
        if user_id in self.connections and platform in self.connections[user_id]:
            del self.connections[user_id][platform]


# Global auth manager instance
auth_manager = SocialAuthManager()
