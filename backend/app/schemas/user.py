from datetime import date, datetime
from typing import Literal, Optional
from uuid import UUID
from pydantic import BaseModel, Field, field_validator

from app.schemas.auth import validate_indian_phone


class UserProfileResponse(BaseModel):
    user_id: UUID
    email: str
    role: str
    full_name: str
    dob: date
    address: str
    phone: str
    gender: str
    occupation: str
    college_name: Optional[str] = None
    course_degree: Optional[str] = None
    year_of_study: Optional[str] = None
    years_of_experience: Optional[int] = None
    company_name: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    dob: Optional[date] = None
    address: Optional[str] = Field(default=None, min_length=5, max_length=500)
    phone: Optional[str] = None
    gender: Optional[Literal["Male", "Female", "Other"]] = None
    occupation: Optional[Literal["student", "employee"]] = None
    college_name: Optional[str] = Field(default=None, max_length=200)
    course_degree: Optional[str] = Field(default=None, max_length=150)
    year_of_study: Optional[str] = Field(default=None, max_length=50)
    years_of_experience: Optional[int] = Field(default=None, ge=0, le=60)
    company_name: Optional[str] = Field(default=None, max_length=200)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        return validate_indian_phone(v)
