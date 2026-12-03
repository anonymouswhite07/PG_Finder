from datetime import datetime
from typing import Literal, Optional
from uuid import UUID
from pydantic import BaseModel, Field


class RegisterDeviceRequest(BaseModel):
    token: str = Field(..., min_length=10, max_length=512)
    platform: Literal["android", "ios"]
    subscribe_all_users: bool = True


class NotificationLogResponse(BaseModel):
    id: UUID
    pg_id: Optional[UUID] = None
    title: str
    body: str
    topic: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
