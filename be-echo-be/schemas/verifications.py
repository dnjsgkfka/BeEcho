from pydantic import BaseModel
from typing import Optional

class SaveVerificationRequest(BaseModel):
    user_id: int
    group_id: Optional[int] = None
    image_url: str
    is_verified: bool
    confidence: Optional[str] = None
    date: str  # "2026-07-21"