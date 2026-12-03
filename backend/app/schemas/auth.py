from datetime import date
import re
from typing import List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

INDIAN_PHONE_REGEX = re.compile(r"^[6-9]\d{9}$")


def validate_indian_phone(value: str) -> str:
    cleaned = re.sub(r"[\s\-+]", "", value)
    if cleaned.startswith("91") and len(cleaned) == 12:
        cleaned = cleaned[2:]
    if not INDIAN_PHONE_REGEX.match(cleaned):
        raise ValueError("Phone number must be a valid 10-digit Indian mobile number.")
    return cleaned


def validate_password_strength(value: str) -> str:
    if len(value) < 8:
        raise ValueError("Password must be at least 8 characters long.")
    if not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
        raise ValueError("Password must contain at least one letter and one number.")
    return value


class UserRegisterPayload(BaseModel):
    role: Literal["user"] = "user"
    email: EmailStr
    password: str
    full_name: str = Field(..., min_length=2, max_length=150)
    dob: date
    address: str = Field(..., min_length=5, max_length=500)
    phone: str
    gender: Literal["Male", "Female", "Other"]
    occupation: Literal["student", "employee"]

    # Conditional Student
    college_name: Optional[str] = Field(default=None, max_length=200)
    course_degree: Optional[str] = Field(default=None, max_length=150)
    year_of_study: Optional[str] = Field(default=None, max_length=50)

    # Conditional Employee
    years_of_experience: Optional[int] = Field(default=None, ge=0, le=60)
    company_name: Optional[str] = Field(default=None, max_length=200)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return validate_indian_phone(v)

    @field_validator("password")
    @classmethod
    def check_password(cls, v: str) -> str:
        return validate_password_strength(v)

    @model_validator(mode="after")
    def check_occupation_fields(self) -> "UserRegisterPayload":
        if self.occupation == "student":
            if not self.college_name or not self.course_degree or not self.year_of_study:
                raise ValueError(
                    "Students must provide college_name, course_degree, and year_of_study."
                )
        elif self.occupation == "employee":
            if self.years_of_experience is None or not self.company_name:
                raise ValueError(
                    "Employees must provide years_of_experience and company_name."
                )
        return self


class OwnerRegisterPayload(BaseModel):
    role: Literal["owner"] = "owner"
    email: EmailStr
    password: str
    full_name: Optional[str] = Field(default=None, max_length=150)

    # Initial PG listing fields (Section 4.1 of PDF)
    pg_name: str = Field(..., min_length=2, max_length=200)
    pg_contact: str
    address: str = Field(..., min_length=5, max_length=500)
    city: str = Field(default="Chennai", min_length=2, max_length=100)
    locality: str = Field(default="", max_length=150)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    rent_min: int = Field(..., ge=500, le=200000)
    rent_max: int = Field(..., ge=500, le=200000)
    gender_category: Literal["boys", "girls", "unisex"]
    sharing_options: List[int] = Field(..., min_length=1)
    room_type: Literal["ac", "non_ac", "both"]
    food_available: bool = True
    washing_machine: bool = False
    wifi: bool = True
    parking: bool = False
    power_backup: bool = False
    cctv: bool = False
    housekeeping: bool = False
    other_facilities: List[str] = Field(default_factory=list)
    image_urls: List[str] = Field(default_factory=list)

    @field_validator("pg_contact")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return validate_indian_phone(v)

    @field_validator("password")
    @classmethod
    def check_password(cls, v: str) -> str:
        return validate_password_strength(v)

    @model_validator(mode="after")
    def check_rent(self) -> "OwnerRegisterPayload":
        if self.rent_max < self.rent_min:
            raise ValueError("rent_max must be greater than or equal to rent_min.")
        return self


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: Literal["user", "owner"]


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def check_password(cls, v: str) -> str:
        return validate_password_strength(v)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    role: str
    user_id: str
    email: str
