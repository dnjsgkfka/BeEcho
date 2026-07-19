from pydantic import BaseModel
from typing import Optional

class CreateGroupRequest(BaseModel):
    name: str

class JoinGroupRequest(BaseModel):
    code: str

class UpdateGroupNameRequest(BaseModel):
    name: str

class UpdateAnnouncementRequest(BaseModel):
    announcement: Optional[str] = None