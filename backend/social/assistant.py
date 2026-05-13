"""AI Assistant with tool calling capabilities."""
from typing import List, Dict, Any
import json
from .ai_assistant import ai_assistant as ai_content_generator


class AIAssistant:
    """AI Assistant for social media management with tool calling."""

    def __init__(self):
        self.conversation_history = {}
        self.content_generator = ai_content_generator
        self.available_tools = {
            "generate_image": {
                "description": "Generate an AI image for social media post",
                "parameters": ["prompt", "model", "count"]
            },
            "generate_video": {
                "description": "Generate an AI video for social media post",
                "parameters": ["prompt", "duration"]
            },
            "create_post": {
                "description": "Create a social media post",
                "parameters": ["platform", "content", "media_urls"]
            },
            "schedule_post": {
                "description": "Schedule a post with AI optimization",
                "parameters": ["platform", "content", "auto_schedule"]
            },
            "analyze_engagement": {
                "description": "Analyze post engagement and suggest improvements",
                "parameters": ["post_id"]
            },
            "suggest_content": {
                "description": "Generate content ideas based on topic",
                "parameters": ["topic", "platform", "tone"]
            }
        }

    async def process_message(self, user_id: str, message: str, context: Dict = None) -> Dict[str, Any]:
        """
        Process user message and determine if tool calling is needed.

        Returns response with message and optional tool calls.
        """
        # Store conversation history
        if user_id not in self.conversation_history:
            self.conversation_history[user_id] = []

        self.conversation_history[user_id].append({
            "role": "user",
            "content": message
        })

        # Analyze message for tool calling intent
        tool_calls = self._detect_tool_calls(message)

        # Generate response using real AI
        response_message = await self._generate_response(message, tool_calls, context)

        # Store assistant response
        self.conversation_history[user_id].append({
            "role": "assistant",
            "content": response_message
        })

        return {
            "message": response_message,
            "tool_calls": tool_calls,
            "suggestions": self._generate_suggestions(message)
        }

    def _detect_tool_calls(self, message: str) -> List[Dict]:
        """
        Detect if message requires tool calling.

        Placeholder implementation - will use LLM for real intent detection.
        """
        tool_calls = []
        message_lower = message.lower()

        # Simple keyword matching (placeholder)
        if "generate" in message_lower and "image" in message_lower:
            tool_calls.append({
                "tool": "generate_image",
                "parameters": {
                    "prompt": self._extract_prompt(message),
                    "model": "sd15",
                    "count": 1
                }
            })

        if "create post" in message_lower or "post about" in message_lower:
            tool_calls.append({
                "tool": "create_post",
                "parameters": {
                    "platform": self._extract_platform(message),
                    "content": self._extract_content(message),
                    "media_urls": []
                }
            })

        if "schedule" in message_lower:
            tool_calls.append({
                "tool": "schedule_post",
                "parameters": {
                    "platform": self._extract_platform(message),
                    "content": self._extract_content(message),
                    "auto_schedule": True
                }
            })

        return tool_calls

    async def _generate_response(self, message: str, tool_calls: List[Dict], context: Dict = None) -> str:
        """
        Generate AI response using OpenAI/Anthropic.
        """
        if tool_calls:
            tools_str = ", ".join([tc["tool"] for tc in tool_calls])
            return f"I'll help you with that. I'm calling these tools: {tools_str}"

        # Use real AI for responses
        try:
            # Check if it's a content generation request
            message_lower = message.lower()

            if any(word in message_lower for word in ["write", "create post", "post about", "content for"]):
                # Extract topic and platform
                topic = self._extract_content(message)
                platform = self._extract_platform(message)
                tone = "professional" if "professional" in message_lower else "casual"

                # Generate content using AI
                content = await self.content_generator.generate_post_content(
                    topic=topic,
                    platform=platform,
                    tone=tone
                )
                return f"Here's a {platform} post for you:\n\n{content}"

            # For general queries, provide helpful response
            if "help" in message_lower or "what can you do" in message_lower:
                return """I can help you with:
- Generate AI images and videos for your posts
- Create and schedule social media posts
- Suggest content ideas and optimal posting times
- Analyze engagement and improve your content

Just tell me what you need!"""

            if "content idea" in message_lower or "what should i post" in message_lower:
                return "I can suggest content ideas! What topic or niche are you interested in? Which platform are you posting to?"

            # Default helpful response
            return "I'm here to help with your social media management. I can write posts, generate images, schedule content, and more. What would you like to do?"

        except Exception as e:
            # Fallback to simple response if AI fails
            return f"I'm here to help with your social media management. What would you like to do? (Note: AI service temporarily unavailable)"

    def _generate_suggestions(self, message: str) -> List[str]:
        """Generate quick action suggestions based on message."""
        suggestions = []
        message_lower = message.lower()

        if "image" in message_lower:
            suggestions.append("Generate an AI image")

        if "post" in message_lower:
            suggestions.append("Create a new post")
            suggestions.append("Schedule for optimal time")

        if not suggestions:
            suggestions = [
                "Generate content ideas",
                "Create a post",
                "Schedule posts"
            ]

        return suggestions[:3]  # Max 3 suggestions

    def _extract_prompt(self, message: str) -> str:
        """Extract image generation prompt from message."""
        # Simple extraction (placeholder)
        keywords = ["generate", "create", "make", "image of", "picture of"]
        for keyword in keywords:
            if keyword in message.lower():
                parts = message.lower().split(keyword)
                if len(parts) > 1:
                    return parts[1].strip()
        return message

    def _extract_platform(self, message: str) -> str:
        """Extract platform from message."""
        platforms = ["facebook", "twitter", "instagram", "linkedin"]
        message_lower = message.lower()

        for platform in platforms:
            if platform in message_lower:
                return platform

        return "facebook"  # Default

    def _extract_content(self, message: str) -> str:
        """Extract post content from message."""
        # Simple extraction (placeholder)
        keywords = ["post about", "write about", "content:", "post:"]
        for keyword in keywords:
            if keyword in message.lower():
                parts = message.lower().split(keyword)
                if len(parts) > 1:
                    return parts[1].strip()
        return message

    def get_available_tools(self) -> Dict[str, Dict]:
        """Get list of available tools."""
        return self.available_tools


# Global AI assistant instance
ai_assistant = AIAssistant()
