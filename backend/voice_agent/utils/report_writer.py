import os
import json
from datetime import datetime
from typing import Any
import sys

def session_report(ctx: Any, session: Any, summary: Any) -> None:
    """
    Generate a report for a session.
    Args:
        ctx: The job context (provides room information).
        session: The AgentSession instance (provides history and metrics).
        summary: The UsageSummary object from LiveKit metrics.
    """
    base_dir = os.path.dirname(os.path.dirname(__file__))
    output_dir = "reports"
    reports_dir = os.path.join(base_dir, "..", "assets", output_dir)
    os.makedirs(reports_dir, exist_ok=True)
    filename = os.path.normpath(os.path.join(reports_dir, f"{ctx.room.name}_report.json"))

    # Convert UsageSummary to a serializable dictionary
    usage_dict = None
    if summary is not None:
        usage_dict = {
            "llm_prompt_tokens": summary.llm_prompt_tokens,
            "llm_prompt_cached_tokens": summary.llm_prompt_cached_tokens,
            "llm_completion_tokens": summary.llm_completion_tokens,
            "llm_input_audio_tokens": summary.llm_input_audio_tokens,
            "llm_output_audio_tokens": summary.llm_output_audio_tokens,
        }

    report_data = {
        "session_info": {
            "room_name": ctx.room.name,
            "start_time": datetime.now().strftime('%Y-%m-%d %H:%M'),
            "usage": usage_dict
        },
        "transcript": []
    }

    for item in session.history.items:
        role = item.role
        report_data["transcript"].append({
            "role": role,
            "content": item.content,
            "timestamp": datetime.fromtimestamp(item.created_at).strftime('%Y-%m-%d %H:%M')
            })

    with open(filename, "w", encoding="utf-8") as f:
        json.dump(report_data, f, indent=4, ensure_ascii=False)

    print(f"Report for {ctx.room.name} saved to {filename}")
