"""Social media platform authentication."""
from fastapi import HTTPException
from typing import Optional
import os
from datetime import datetime, timedelta
from dotenv import load_dotenv
from database import get_engine, get_session, init_db
from database.models import PlatformConnection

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
        self.engine = init_db()
        self.session = get_session(self.engine)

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

    async def exchange_code_for_token(self, platform: str, code: str, redirect_uri: str, code_verifier: str = None) -> dict:
        """Exchange authorization code for access token."""
        from .oauth_flows import exchange_code_for_token, get_user_info

        # Get access token from platform
        token_data = await exchange_code_for_token(platform, code, redirect_uri, code_verifier)

        # Get user info
        user_info = await get_user_info(platform, token_data["access_token"])

        # Add username to token data
        token_data["username"] = user_info.get("username") or user_info.get("name") or user_info.get("id")

        return token_data

    def store_connection(self, user_id: str, platform: str, token_data: dict):
        """Store platform connection for user."""
        # Check if connection already exists
        connection = self.session.query(PlatformConnection).filter(
            PlatformConnection.user_id == user_id,
            PlatformConnection.platform == platform
        ).first()

        if connection:
            # Update existing connection
            connection.connected = True
            connection.username = token_data.get("username")
            connection.access_token = token_data["access_token"]
            connection.refresh_token = token_data.get("refresh_token")
            connection.expires_at = datetime.now() + timedelta(seconds=token_data.get("expires_in", 3600))
            connection.updated_at = datetime.now()
        else:
            # Create new connection
            connection = PlatformConnection(
                user_id=user_id,
                platform=platform,
                connected=True,
                username=token_data.get("username"),
                access_token=token_data["access_token"],
                refresh_token=token_data.get("refresh_token"),
                expires_at=datetime.now() + timedelta(seconds=token_data.get("expires_in", 3600))
            )
            self.session.add(connection)

        self.session.commit()

    def get_connection(self, user_id: str, platform: str) -> Optional[dict]:
        """Get stored connection for user and platform."""
        connection = self.session.query(PlatformConnection).filter(
            PlatformConnection.user_id == user_id,
            PlatformConnection.platform == platform,
            PlatformConnection.connected == True
        ).first()

        if not connection:
            return None

        return {
            "access_token": connection.access_token,
            "refresh_token": connection.refresh_token,
            "expires_at": connection.expires_at,
            "connected": connection.connected,
            "username": connection.username
        }

    def disconnect(self, user_id: str, platform: str):
        """Disconnect platform for user."""
        connection = self.session.query(PlatformConnection).filter(
            PlatformConnection.user_id == user_id,
            PlatformConnection.platform == platform
        ).first()

        if connection:
            connection.connected = False
            connection.updated_at = datetime.now()
            self.session.commit()


# Global auth manager instance
auth_manager = SocialAuthManager()
