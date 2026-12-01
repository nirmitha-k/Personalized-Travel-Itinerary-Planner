from functools import lru_cache
from typing import Any, Optional

from supabase import Client, create_client

from .config import settings


@lru_cache
def get_db() -> Client:
    return create_client(settings.supabase_url, settings.supabase_service_key)


def log_history(user_id: str, action: str, entity_type: str, entity_id: Optional[str], details: Optional[dict[str, Any]] = None) -> None:
    """Best-effort activity log; never breaks the main request."""
    try:
        get_db().table("history").insert({
            "user_id": user_id, "action": action, "entity_type": entity_type,
            "entity_id": entity_id, "details": details or {},
        }).execute()
    except Exception:
        pass
