from livekit.agents import AgentSession
from livekit.plugins import google
import os
from typing import Optional, Any


def create_agent_session(userdata: Optional[Any] = None) -> AgentSession:
    """
    Create and return a configured AgentSession.
    """
    return AgentSession(
        llm=google.beta.realtime.RealtimeModel(
            voice="Leda",
            api_key=os.getenv("GEMINI_API_KEY"),
            model=os.getenv("LIVE_MODEL_NAME"),
        ),
        # allow_interruptions=True
        userdata=userdata
        )