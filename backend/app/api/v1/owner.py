from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_role
from app.core.database import get_db
from app.models.engagement import Favourite
from app.models.pg import PGListing
from app.models.user import OwnerProfile, User
from app.schemas.owner import (
    OwnerDashboardResponse,
    OwnerFavouritesCountResponse,
    OwnerPGFavouriteCount,
    OwnerProfileResponse,
    OwnerProfileUpdate,
)
from app.services.pg_service import serialize_pg
from app.services.quote_service import get_today_quote

router = APIRouter(prefix="/owner", tags=["PG Owner"])


@router.get("/dashboard", response_model=OwnerDashboardResponse)
def get_owner_dashboard(
    current_user: User = Depends(require_role("owner")),
    db: Session = Depends(get_db),
):
    profile = db.query(OwnerProfile).filter(OwnerProfile.user_id == current_user.id).first()
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found.")

    listings = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.owner_id == current_user.id)
        .order_by(PGListing.created_at.desc())
        .all()
    )
    pg_ids = [p.id for p in listings]
    total_favs = 0
    if pg_ids:
        total_favs = (
            db.query(func.count(Favourite.id))
            .filter(Favourite.pg_id.in_(pg_ids))
            .scalar()
            or 0
        )

    return OwnerDashboardResponse(
        owner=OwnerProfileResponse(
            user_id=current_user.id,
            full_name=profile.full_name,
            email=profile.email,
            phone=profile.phone,
            created_at=profile.created_at,
        ),
        listings=[serialize_pg(p) for p in listings],
        total_favourites=int(total_favs),
        daily_quote=get_today_quote(db),
    )


@router.get("/favourites/count", response_model=OwnerFavouritesCountResponse)
def get_owner_favourites_count(
    current_user: User = Depends(require_role("owner")),
    db: Session = Depends(get_db),
):
    """
    CRITICAL PRIVACY REQUIREMENT:
    Owners ONLY receive aggregate favourite counts.
    User names, phone numbers, emails, and IDs are NEVER queried or returned.
    """
    listings = db.query(PGListing.id, PGListing.name).filter(PGListing.owner_id == current_user.id).all()
    if not listings:
        return OwnerFavouritesCountResponse(total_favourites=0, listings=[])

    pg_ids = [row.id for row in listings]
    counts_rows = (
        db.query(Favourite.pg_id, func.count(Favourite.id))
        .filter(Favourite.pg_id.in_(pg_ids))
        .group_by(Favourite.pg_id)
        .all()
    )
    count_map = {pg_id: int(cnt) for pg_id, cnt in counts_rows}

    per_listing = [
        OwnerPGFavouriteCount(
            pg_id=row.id,
            pg_name=row.name,
            favourite_count=count_map.get(row.id, 0),
        )
        for row in listings
    ]
    total = sum(item.favourite_count for item in per_listing)
    return OwnerFavouritesCountResponse(total_favourites=total, listings=per_listing)


@router.put("/profile", response_model=OwnerProfileResponse)
def update_owner_profile(
    payload: OwnerProfileUpdate,
    current_user: User = Depends(require_role("owner")),
    db: Session = Depends(get_db),
):
    profile = db.query(OwnerProfile).filter(OwnerProfile.user_id == current_user.id).first()
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner profile not found.")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return OwnerProfileResponse(
        user_id=current_user.id,
        full_name=profile.full_name,
        email=profile.email,
        phone=profile.phone,
        created_at=profile.created_at,
    )
