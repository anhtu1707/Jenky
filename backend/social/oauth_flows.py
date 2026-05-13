"""Real OAuth 2.0 flows for social media platforms."""
import httpx
import os
from typing import Dict, Optional
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()


class FacebookOAuth:
    """Facebook OAuth 2.0 implementation."""

    def __init__(self):
        self.app_id = os.getenv("FACEBOOK_APP_ID", "")
        self.app_secret = os.getenv("FACEBOOK_APP_SECRET", "")
        self.token_url = "https://graph.facebook.com/v18.0/oauth/access_token"
        self.user_info_url = "https://graph.facebook.com/me"

    async def exchange_code(self, code: str, redirect_uri: str) -> Dict:
        """Exchange authorization code for access token."""
        if not self.app_id or not self.app_secret:
            raise HTTPException(500, "Facebook credentials not configured")

        async with httpx.AsyncClient() as client:
            response = await client.get(
                self.token_url,
                params={
                    "client_id": self.app_id,
                    "client_secret": self.app_secret,
                    "redirect_uri": redirect_uri,
                    "code": code
                }
            )

            if response.status_code != 200:
                raise HTTPException(400, f"Facebook OAuth failed: {response.text}")

            return response.json()

    async def get_user_info(self, access_token: str) -> Dict:
        """Get user profile information."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                self.user_info_url,
                params={
                    "fields": "id,name,email",
                    "access_token": access_token
                }
            )

            if response.status_code != 200:
                raise HTTPException(400, "Failed to get Facebook user info")

            return response.json()


class TwitterOAuth:
    """Twitter OAuth 2.0 implementation."""

    def __init__(self):
        self.client_id = os.getenv("TWITTER_API_KEY", "")
        self.client_secret = os.getenv("TWITTER_API_SECRET", "")
        self.token_url = "https://api.twitter.com/2/oauth2/token"
        self.user_info_url = "https://api.twitter.com/2/users/me"

    async def exchange_code(self, code: str, redirect_uri: str, code_verifier: str) -> Dict:
        """Exchange authorization code for access token (PKCE flow)."""
        if not self.client_id or not self.client_secret:
            raise HTTPException(500, "Twitter credentials not configured")

        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.token_url,
                data={
                    "code": code,
                    "grant_type": "authorization_code",
                    "client_id": self.client_id,
                    "redirect_uri": redirect_uri,
                    "code_verifier": code_verifier
                },
                auth=(self.client_id, self.client_secret)
            )

            if response.status_code != 200:
                raise HTTPException(400, f"Twitter OAuth failed: {response.text}")

            return response.json()

    async def get_user_info(self, access_token: str) -> Dict:
        """Get user profile information."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                self.user_info_url,
                headers={"Authorization": f"Bearer {access_token}"}
            )

            if response.status_code != 200:
                raise HTTPException(400, "Failed to get Twitter user info")

            return response.json()


class InstagramOAuth:
    """Instagram OAuth 2.0 implementation."""

    def __init__(self):
        self.client_id = os.getenv("INSTAGRAM_CLIENT_ID", "")
        self.client_secret = os.getenv("INSTAGRAM_CLIENT_SECRET", "")
        self.token_url = "https://api.instagram.com/oauth/access_token"
        self.user_info_url = "https://graph.instagram.com/me"

    async def exchange_code(self, code: str, redirect_uri: str) -> Dict:
        """Exchange authorization code for access token."""
        if not self.client_id or not self.client_secret:
            raise HTTPException(500, "Instagram credentials not configured")

        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.token_url,
                data={
                    "client_id": self.client_id,
                    "client_secret": self.client_secret,
                    "grant_type": "authorization_code",
                    "redirect_uri": redirect_uri,
                    "code": code
                }
            )

            if response.status_code != 200:
                raise HTTPException(400, f"Instagram OAuth failed: {response.text}")

            return response.json()

    async def get_user_info(self, access_token: str) -> Dict:
        """Get user profile information."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                self.user_info_url,
                params={
                    "fields": "id,username",
                    "access_token": access_token
                }
            )

            if response.status_code != 200:
                raise HTTPException(400, "Failed to get Instagram user info")

            return response.json()


class LinkedInOAuth:
    """LinkedIn OAuth 2.0 implementation."""

    def __init__(self):
        self.client_id = os.getenv("LINKEDIN_CLIENT_ID", "")
        self.client_secret = os.getenv("LINKEDIN_CLIENT_SECRET", "")
        self.token_url = "https://www.linkedin.com/oauth/v2/accessToken"
        self.user_info_url = "https://api.linkedin.com/v2/me"

    async def exchange_code(self, code: str, redirect_uri: str) -> Dict:
        """Exchange authorization code for access token."""
        if not self.client_id or not self.client_secret:
            raise HTTPException(500, "LinkedIn credentials not configured")

        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.token_url,
                data={
                    "grant_type": "authorization_code",
                    "code": code,
                    "redirect_uri": redirect_uri,
                    "client_id": self.client_id,
                    "client_secret": self.client_secret
                },
                headers={"Content-Type": "application/x-www-form-urlencoded"}
            )

            if response.status_code != 200:
                raise HTTPException(400, f"LinkedIn OAuth failed: {response.text}")

            return response.json()

    async def get_user_info(self, access_token: str) -> Dict:
        """Get user profile information."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                self.user_info_url,
                headers={"Authorization": f"Bearer {access_token}"}
            )

            if response.status_code != 200:
                raise HTTPException(400, "Failed to get LinkedIn user info")

            return response.json()


# OAuth provider instances
oauth_providers = {
    "facebook": FacebookOAuth(),
    "twitter": TwitterOAuth(),
    "instagram": InstagramOAuth(),
    "linkedin": LinkedInOAuth()
}


async def exchange_code_for_token(platform: str, code: str, redirect_uri: str, code_verifier: Optional[str] = None) -> Dict:
    """Exchange authorization code for access token."""
    provider = oauth_providers.get(platform)
    if not provider:
        raise HTTPException(400, f"Unsupported platform: {platform}")

    if platform == "twitter" and code_verifier:
        return await provider.exchange_code(code, redirect_uri, code_verifier)
    else:
        return await provider.exchange_code(code, redirect_uri)


async def get_user_info(platform: str, access_token: str) -> Dict:
    """Get user profile information from platform."""
    provider = oauth_providers.get(platform)
    if not provider:
        raise HTTPException(400, f"Unsupported platform: {platform}")

    return await provider.get_user_info(access_token)
