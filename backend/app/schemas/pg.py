from datetime import datetime
from typing import List, Literal, Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

from app.schemas.auth import validate_indian_phone


class TrustScoreBreakdown(BaseModel):
    score: int
    max_score: int = 100
    missing_items: List[str]
    disclaimer: str = (
        "Completeness score based on provided listing details. "
        "This does not constitute legal or physical verification."
    )


class PGFacilitySchema(BaseModel):
    washing_machine: bool = False
    wifi: bool = False
    parking: bool = False
    power_backup: bool = False
    cctv: bool = False
    housekeeping: bool = False
    other_facilities: List[str] = Field(default_factory=list)

    model_config = {"from_attributes": True}


class PGImageSchema(BaseModel):
    id: UUID
    image_url: str
    display_order: int

    model_config = {"from_attributes": True}


class PGCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    contact_phone: str
    contact_email: EmailStr
    address: str = Field(..., min_length=5, max_length=500)
    city: str = Field(..., min_length=2, max_length=100)
    locality: str = Field(..., min_length=2, max_length=150)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    rent_min: int = Field(..., ge=500, le=200000)
    rent_max: int = Field(..., ge=500, le=200000)
    gender_category: Literal["boys", "girls", "unisex"]
    room_type: Literal["ac", "non_ac", "both"]
    food_available: bool = True
    sharing_options: List[int] = Field(..., min_length=1)
    description: Optional[str] = Field(default=None, max_length=2000)
    facilities: PGFacilitySchema = Field(default_factory=PGFacilitySchema)
    image_urls: List[str] = Field(default_factory=list)

    @field_validator("contact_phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return validate_indian_phone(v)

    @model_validator(mode="after")
    def check_rent(self) -> "PGCreateRequest":
        if self.rent_max < self.rent_min:
            raise ValueError("rent_max must be >= rent_min.")
        return self


class PGUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    contact_phone: Optional[str] = None
    contact_email: Optional[EmailStr] = None
    address: Optional[str] = Field(default=None, min_length=5, max_length=500)
    city: Optional[str] = Field(default=None, min_length=2, max_length=100)
    locality: Optional[str] = Field(default=None, min_length=2, max_length=150)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    rent_min: Optional[int] = Field(default=None, ge=500, le=200000)
    rent_max: Optional[int] = Field(default=None, ge=500, le=200000)
    gender_category: Optional[Literal["boys", "girls", "unisex"]] = None
    room_type: Optional[Literal["ac", "non_ac", "both"]] = None
    food_available: Optional[bool] = None
    sharing_options: Optional[List[int]] = None
    description: Optional[str] = Field(default=None, max_length=2000)
    facilities: Optional[PGFacilitySchema] = None
    image_urls: Optional[List[str]] = None

    @field_validator("contact_phone")
    @classmethod
    def check_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        return validate_indian_phone(v)


class PGResponse(BaseModel):
    id: UUID
    owner_id: UUID
    name: str
    contact_phone: str
    contact_email: str
    address: str
    city: str
    locality: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    rent_min: int
    rent_max: int
    gender_category: str
    room_type: str
    food_available: bool
    sharing_options: List[int]
    description: Optional[str] = None
    trust_score: int
    trust_breakdown: Optional[TrustScoreBreakdown] = None
    is_published: bool
    images: List[PGImageSchema] = Field(default_factory=list)
    facilities: Optional[PGFacilitySchema] = None
    is_favourite: bool = False
    distance_km: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ComparisonRequest(BaseModel):
    pg_ids: List[UUID] = Field(..., min_length=2, max_length=4)


class ComparisonResponse(BaseModel):
    items: List[PGResponse]
