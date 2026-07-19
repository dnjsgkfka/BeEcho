from pydantic import BaseModel
from typing import Optional

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    username: Optional[str] = None
    photo_url: Optional[str] = None