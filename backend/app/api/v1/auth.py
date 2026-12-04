import secrets
from typing import Union

from fastapi import APIRouter, Depends, HTTPException, status
import jwt
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.rate_limit import rate_limit
from app.core.redis_client import cache_store
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.pg import PGFacility, PGImage, PGListing
from app.models.user import OwnerProfile, User, UserProfile
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    OwnerRegisterPayload,
    RefreshTokenRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserRegisterPayload,
)
from app.schemas.common import MessageResponse
from app.schemas.pg import PGFacilitySchema
from app.services.notification_service import send_new_pg_notification
from app.services.trust_score import calculate_trust_score

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit(max_requests=20, window_seconds=60))],
)
def register(
    payload: Union[UserRegisterPayload, OwnerRegisterPayload],
    db: Session = Depends(get_db),
):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.flush()

    created_pg = None
    if isinstance(payload, UserRegisterPayload):
        profile = UserProfile(
            user_id=user.id,
            full_name=payload.full_name,
            dob=payload.dob,
            address=payload.address,
            phone=payload.phone,
            gender=payload.gender,
            occupation=payload.occupation,
            college_name=payload.college_name if payload.occupation == "student" else None,
            course_degree=payload.course_degree if payload.occupation == "student" else None,
            year_of_study=payload.year_of_study if payload.occupation == "student" else None,
            years_of_experience=payload.years_of_experience if payload.occupation == "employee" else None,
            company_name=payload.company_name if payload.occupation == "employee" else None,
        )
        db.add(profile)
    else:
        owner_profile = OwnerProfile(
            user_id=user.id,
            full_name=payload.full_name or f"{payload.pg_name} Owner",
            email=payload.email.lower(),
            phone=payload.pg_contact,
        )
        db.add(owner_profile)

        fac_schema = PGFacilitySchema(
            washing_machine=payload.washing_machine,
            wifi=payload.wifi,
            parking=payload.parking,
            power_backup=payload.power_backup,
            cctv=payload.cctv,
            housekeeping=payload.housekeeping,
            other_facilities=payload.other_facilities,
        )
        locality = payload.locality.strip() or payload.city.strip()
        trust = calculate_trust_score(
            contact_phone=payload.pg_contact,
            contact_email=payload.email.lower(),
            address=payload.address,
            city=payload.city,
            locality=locality,
            image_count=len(payload.image_urls),
            rent_min=payload.rent_min,
            rent_max=payload.rent_max,
            room_type=payload.room_type,
            sharing_options=payload.sharing_options,
            facilities=fac_schema,
            latitude=payload.latitude,
            longitude=payload.longitude,
        )
        created_pg = PGListing(
            owner_id=user.id,
            name=payload.pg_name,
            contact_phone=payload.pg_contact,
            contact_email=payload.email.lower(),
            address=payload.address,
            city=payload.city,
            locality=locality,
            latitude=payload.latitude,
            longitude=payload.longitude,
            rent_min=payload.rent_min,
            rent_max=payload.rent_max,
            gender_category=payload.gender_category,
            room_type=payload.room_type,
            food_available=payload.food_available,
            sharing_options=payload.sharing_options,
            trust_score=trust.score,
        )
        db.add(created_pg)
        db.flush()

        db.add(
            PGFacility(
                pg_id=created_pg.id,
                washing_machine=payload.washing_machine,
                wifi=payload.wifi,
                parking=payload.parking,
                power_backup=payload.power_backup,
                cctv=payload.cctv,
                housekeeping=payload.housekeeping,
                other_facilities=payload.other_facilities,
            )
        )
        for idx, url in enumerate(payload.image_urls):
            db.add(PGImage(pg_id=created_pg.id, image_url=url, display_order=idx))

    db.commit()
    db.refresh(user)

    if created_pg is not None:
        db.refresh(created_pg)
        send_new_pg_notification(db, created_pg)

    access_token = create_access_token(str(user.id), user.role)
    refresh_token = create_refresh_token(str(user.id), user.role)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        role=user.role,
        user_id=str(user.id),
        email=user.email,
    )


@router.post(
    "/login",
    response_model=TokenResponse,
    dependencies=[Depends(rate_limit(max_requests=30, window_seconds=60))],
)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if user.role != payload.role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"This account is registered as '{user.role}', not '{payload.role}'.",
        )

    access_token = create_access_token(str(user.id), user.role)
    refresh_token = create_refresh_token(str(user.id), user.role)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        role=user.role,
        user_id=str(user.id),
        email=user.email,
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_tokens(payload: RefreshTokenRequest, db: Session = Depends(get_db)):
    try:
        decoded = decode_token(payload.refresh_token)
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token.",
        )
    if decoded.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type.")

    jti = decoded.get("jti")
    if jti and cache_store.get_value(f"revoked:{jti}"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token revoked.")

    from uuid import UUID

    user_id = decoded.get("sub")
    try:
        user_uuid = UUID(str(user_id))
    except (ValueError, TypeError):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token subject.")

    user = db.query(User).filter(User.id == user_uuid).first()
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found.")

    access_token = create_access_token(str(user.id), user.role)
    new_refresh = create_refresh_token(str(user.id), user.role)
    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh,
        role=user.role,
        user_id=str(user.id),
        email=user.email,
    )


@router.post("/logout", response_model=MessageResponse)
def logout(
    payload: RefreshTokenRequest | None = None,
    current_user: User = Depends(get_current_user),
):
    if payload and payload.refresh_token:
        try:
            decoded = decode_token(payload.refresh_token)
            jti = decoded.get("jti")
            if jti:
                cache_store.set_value(f"revoked:{jti}", "1", ttl_seconds=7 * 86400)
        except jwt.PyJWTError:
            pass
    return MessageResponse(message="Logged out successfully.")


@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    dependencies=[Depends(rate_limit(max_requests=10, window_seconds=60))],
)
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if user is not None:
        reset_token = secrets.token_urlsafe(24)
        cache_store.set_value(f"pwd_reset:{reset_token}", str(user.id), ttl_seconds=900)
    return MessageResponse(
        message="If an account exists for this email, password reset instructions have been sent."
    )


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    from uuid import UUID

    user_id = cache_store.get_value(f"pwd_reset:{payload.token}")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired password reset token.",
        )
    user = db.query(User).filter(User.id == UUID(user_id)).first()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.password_hash = hash_password(payload.new_password)
    db.commit()
    cache_store.delete_value(f"pwd_reset:{payload.token}")
    return MessageResponse(message="Password has been reset successfully.")
