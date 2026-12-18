from datetime import datetime
from beanie import Document
from pydantic import Field


class ChatMessage(Document):
    """Per-user conversational history entry for GlowCare AI Assistant."""

    user_id: str = Field(..., index=True)
    session_id: str = Field(default="default", index=True)
    role: str  # "user" | "assistant"
    content: str
    suggested_prompts: list[str] = Field(default_factory=list)
    is_urgent: bool = False
    source: str = "local_assistant"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "ai_chat_messages"
