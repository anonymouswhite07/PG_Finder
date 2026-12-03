from datetime import datetime
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.auth import validate_indian_phone
from app.schemas.pg import PGResponse
from app.schemas.quote import DailyQuoteResponse


class OwnerProfileResponse(BaseModel):
    user_id: UUID
    full_name: str
    email: str
    phone: str
    created_at: datetime

    model_config = {"from_attributes": True}


class OwnerProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        return validate_indian_phone(v)


class OwnerPGFavouriteCount(BaseModel):
    """Privacy-safe: contains ONLY aggregate count, never user PII."""
    pg_id: UUID
    pg_name: str
    favourite_count: int


class OwnerFavouritesCountResponse(BaseModel):
    """Privacy-safe response for owner's Favourites tab."""
    total_favourites: int
    listings: List[OwnerPGFavouriteCount]


class OwnerDashboardResponse(BaseModel):
    owner: OwnerProfileResponse
    listings: List[PGResponse]
    total_favourites: int
    daily_quote: DailyQuoteResponse
