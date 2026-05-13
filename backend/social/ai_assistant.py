"""AI Assistant integration with OpenAI and Anthropic."""
import os
from typing import Optional, List, Dict
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()


class AIAssistant:
    """AI Assistant for content generation and optimization."""

    def __init__(self):
        self.openai_key = os.getenv("OPENAI_API_KEY", "")
        self.anthropic_key = os.getenv("ANTHROPIC_API_KEY", "")
        self.model = os.getenv("AI_MODEL", "gpt-4")

        # Determine which provider to use
        if self.model.startswith("gpt") or self.model.startswith("o1"):
            self.provider = "openai"
        elif self.model.startswith("claude"):
            self.provider = "anthropic"
        else:
            self.provider = "openai"  # default

    async def generate_post_content(
        self,
        topic: str,
        platform: str,
        tone: str = "professional",
        max_length: Optional[int] = None
    ) -> str:
        """Generate social media post content."""
        if self.provider == "openai":
            return await self._generate_with_openai(topic, platform, tone, max_length)
        else:
            return await self._generate_with_anthropic(topic, platform, tone, max_length)

    async def _generate_with_openai(
        self,
        topic: str,
        platform: str,
        tone: str,
        max_length: Optional[int]
    ) -> str:
        """Generate content using OpenAI API."""
        if not self.openai_key:
            raise HTTPException(500, "OpenAI API key not configured")

        try:
            import httpx

            # Platform-specific constraints
            constraints = {
                "twitter": "280 characters max",
                "facebook": "500 characters recommended",
                "instagram": "2200 characters max, use hashtags",
                "linkedin": "1300 characters recommended, professional tone"
            }

            constraint = constraints.get(platform, "500 characters")
            if max_length:
                constraint = f"{max_length} characters max"

            prompt = f"""Write a {tone} social media post for {platform} about: {topic}

Requirements:
- {constraint}
- Engaging and authentic
- Include relevant hashtags if appropriate
- No emojis unless specifically requested

Post:"""

            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.openai_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": self.model,
                        "messages": [
                            {"role": "system", "content": "You are a social media content expert."},
                            {"role": "user", "content": prompt}
                        ],
                        "temperature": 0.7,
                        "max_tokens": 500
                    },
                    timeout=30.0
                )

                if response.status_code != 200:
                    raise HTTPException(500, f"OpenAI API error: {response.text}")

                data = response.json()
                return data["choices"][0]["message"]["content"].strip()

        except Exception as e:
            raise HTTPException(500, f"Failed to generate content: {str(e)}")

    async def _generate_with_anthropic(
        self,
        topic: str,
        platform: str,
        tone: str,
        max_length: Optional[int]
    ) -> str:
        """Generate content using Anthropic API."""
        if not self.anthropic_key:
            raise HTTPException(500, "Anthropic API key not configured")

        try:
            import httpx

            # Platform-specific constraints
            constraints = {
                "twitter": "280 characters max",
                "facebook": "500 characters recommended",
                "instagram": "2200 characters max, use hashtags",
                "linkedin": "1300 characters recommended, professional tone"
            }

            constraint = constraints.get(platform, "500 characters")
            if max_length:
                constraint = f"{max_length} characters max"

            prompt = f"""Write a {tone} social media post for {platform} about: {topic}

Requirements:
- {constraint}
- Engaging and authentic
- Include relevant hashtags if appropriate
- No emojis unless specifically requested

Post:"""

            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://api.anthropic.com/v1/messages",
                    headers={
                        "x-api-key": self.anthropic_key,
                        "anthropic-version": "2023-06-01",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": self.model,
                        "max_tokens": 500,
                        "messages": [
                            {"role": "user", "content": prompt}
                        ]
                    },
                    timeout=30.0
                )

                if response.status_code != 200:
                    raise HTTPException(500, f"Anthropic API error: {response.text}")

                data = response.json()
                return data["content"][0]["text"].strip()

        except Exception as e:
            raise HTTPException(500, f"Failed to generate content: {str(e)}")

    async def optimize_post(self, content: str, platform: str) -> Dict[str, any]:
        """Analyze and optimize post content."""
        if self.provider == "openai":
            return await self._optimize_with_openai(content, platform)
        else:
            return await self._optimize_with_anthropic(content, platform)

    async def _optimize_with_openai(self, content: str, platform: str) -> Dict:
        """Optimize content using OpenAI."""
        if not self.openai_key:
            return {
                "optimized_content": content,
                "suggestions": ["OpenAI API key not configured"],
                "engagement_score": 0.5
            }

        try:
            import httpx

            prompt = f"""Analyze this {platform} post and provide optimization suggestions:

"{content}"

Provide:
1. Optimized version
2. 3 specific improvement suggestions
3. Predicted engagement score (0-1)

Format as JSON:
{{"optimized_content": "...", "suggestions": ["...", "...", "..."], "engagement_score": 0.8}}"""

            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.openai_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": self.model,
                        "messages": [
                            {"role": "system", "content": "You are a social media optimization expert. Always respond with valid JSON."},
                            {"role": "user", "content": prompt}
                        ],
                        "temperature": 0.5,
                        "max_tokens": 500
                    },
                    timeout=30.0
                )

                if response.status_code != 200:
                    return {
                        "optimized_content": content,
                        "suggestions": ["API error occurred"],
                        "engagement_score": 0.5
                    }

                data = response.json()
                result_text = data["choices"][0]["message"]["content"].strip()

                # Try to parse JSON response
                import json
                try:
                    return json.loads(result_text)
                except:
                    return {
                        "optimized_content": content,
                        "suggestions": [result_text],
                        "engagement_score": 0.5
                    }

        except Exception as e:
            return {
                "optimized_content": content,
                "suggestions": [f"Error: {str(e)}"],
                "engagement_score": 0.5
            }

    async def _optimize_with_anthropic(self, content: str, platform: str) -> Dict:
        """Optimize content using Anthropic."""
        if not self.anthropic_key:
            return {
                "optimized_content": content,
                "suggestions": ["Anthropic API key not configured"],
                "engagement_score": 0.5
            }

        try:
            import httpx

            prompt = f"""Analyze this {platform} post and provide optimization suggestions:

"{content}"

Provide:
1. Optimized version
2. 3 specific improvement suggestions
3. Predicted engagement score (0-1)

Format as JSON:
{{"optimized_content": "...", "suggestions": ["...", "...", "..."], "engagement_score": 0.8}}"""

            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://api.anthropic.com/v1/messages",
                    headers={
                        "x-api-key": self.anthropic_key,
                        "anthropic-version": "2023-06-01",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": self.model,
                        "max_tokens": 500,
                        "messages": [
                            {"role": "user", "content": prompt}
                        ]
                    },
                    timeout=30.0
                )

                if response.status_code != 200:
                    return {
                        "optimized_content": content,
                        "suggestions": ["API error occurred"],
                        "engagement_score": 0.5
                    }

                data = response.json()
                result_text = data["content"][0]["text"].strip()

                # Try to parse JSON response
                import json
                try:
                    return json.loads(result_text)
                except:
                    return {
                        "optimized_content": content,
                        "suggestions": [result_text],
                        "engagement_score": 0.5
                    }

        except Exception as e:
            return {
                "optimized_content": content,
                "suggestions": [f"Error: {str(e)}"],
                "engagement_score": 0.5
            }

    async def suggest_hashtags(self, content: str, platform: str, count: int = 5) -> List[str]:
        """Suggest relevant hashtags for content."""
        prompt = f"Suggest {count} relevant hashtags for this {platform} post: {content}\n\nHashtags (one per line, with #):"

        if self.provider == "openai" and self.openai_key:
            try:
                import httpx
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://api.openai.com/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {self.openai_key}",
                            "Content-Type": "application/json"
                        },
                        json={
                            "model": self.model,
                            "messages": [{"role": "user", "content": prompt}],
                            "temperature": 0.7,
                            "max_tokens": 100
                        },
                        timeout=30.0
                    )
                    if response.status_code == 200:
                        data = response.json()
                        hashtags = data["choices"][0]["message"]["content"].strip().split("\n")
                        return [h.strip() for h in hashtags if h.strip().startswith("#")][:count]
            except:
                pass

        # Fallback: generic hashtags
        return [f"#{platform}", "#socialmedia", "#content", "#marketing", "#digital"]


# Global AI assistant instance
ai_assistant = AIAssistant()
