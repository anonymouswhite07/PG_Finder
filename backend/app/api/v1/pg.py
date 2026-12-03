import math
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_optional_user, require_role
from app.core.database import get_db
from app.models.engagement import Favourite, RecentlyViewed
from app.models.pg import PGFacility, PGImage, PGListing
from app.models.user import User
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.pg import (
    PGCreateRequest,
    PGFacilitySchema,
    PGImageSchema,
    PGResponse,
    PGUpdateRequest,
)
from app.services.notification_service import send_new_pg_notification
from app.services.pg_service import haversine_km, serialize_pg
from app.services.storage_service import upload_pg_image
from app.services.trust_score import calculate_trust_score

router = APIRouter(prefix="/pg", tags=["PG Listings"])


@router.post("", response_model=PGResponse, status_code=status.HTTP_201_CREATED)
def create_pg(
    payload: PGCreateRequest,
    current_user: User = Depends(require_role("owner")),
    db: Session = Depends(get_db),
):
    trust = calculate_trust_score(
        contact_phone=payload.contact_phone,
        contact_email=payload.contact_email,
        address=payload.address,
        city=payload.city,
        locality=payload.locality,
        image_count=len(payload.image_urls),
        rent_min=payload.rent_min,
        rent_max=payload.rent_max,
        room_type=payload.room_type,
        sharing_options=payload.sharing_options,
        facilities=payload.facilities,
        latitude=payload.latitude,
        longitude=payload.longitude,
    )

    pg = PGListing(
        owner_id=current_user.id,
        name=payload.name,
        contact_phone=payload.contact_phone,
        contact_email=payload.contact_email,
        address=payload.address,
        city=payload.city,
        locality=payload.locality,
        latitude=payload.latitude,
        longitude=payload.longitude,
        rent_min=payload.rent_min,
        rent_max=payload.rent_max,
        gender_category=payload.gender_category,
        room_type=payload.room_type,
        food_available=payload.food_available,
        sharing_options=payload.sharing_options,
        description=payload.description,
        trust_score=trust.score,
    )
    db.add(pg)
    db.flush()

    db.add(PGFacility(pg_id=pg.id, **payload.facilities.model_dump()))
    for idx, url in enumerate(payload.image_urls):
        db.add(PGImage(pg_id=pg.id, image_url=url, display_order=idx))

    # Commit BEFORE sending notification (Section 7A requirement)
    db.commit()
    db.refresh(pg)

    send_new_pg_notification(db, pg)

    pg = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.id == pg.id)
        .first()
    )
    return serialize_pg(pg)


@router.get("/recently-viewed", response_model=List[PGResponse])
def get_recently_viewed(
    current_user: User = Depends(require_role("user")),
    db: Session = Depends(get_db),
):
    recent_rows = (
        db.query(RecentlyViewed)
        .filter(RecentlyViewed.user_id == current_user.id)
        .order_by(RecentlyViewed.viewed_at.desc())
        .limit(10)
        .all()
    )
    pg_ids = [r.pg_id for r in recent_rows]
    if not pg_ids:
        return []

    fav_ids = {
        f.pg_id
        for f in db.query(Favourite.pg_id).filter(Favourite.user_id == current_user.id).all()
    }
    pgs = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.id.in_(pg_ids))
        .all()
    )
    pg_map = {p.id: p for p in pgs}
    return [serialize_pg(pg_map[pid], favourite_ids=fav_ids) for pid in pg_ids if pid in pg_map]


@router.get("", response_model=PaginatedResponse[PGResponse])
def list_pgs(
    search: Optional[str] = Query(default=None),
    city: Optional[str] = Query(default=None),
    locality: Optional[str] = Query(default=None),
    gender: Optional[str] = Query(default=None),
    room_type: Optional[str] = Query(default=None),
    food: Optional[bool] = Query(default=None),
    sharing: Optional[int] = Query(default=None),
    min_rent: Optional[int] = Query(default=None, ge=0),
    max_rent: Optional[int] = Query(default=None, ge=0),
    lat: Optional[float] = Query(default=None),
    lng: Optional[float] = Query(default=None),
    radius_km: Optional[float] = Query(default=None, ge=0.5, le=100),
    sort_by: str = Query(default="newest"),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=50),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    query = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.is_published.is_(True))
    )

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            (PGListing.name.ilike(term))
            | (PGListing.locality.ilike(term))
            | (PGListing.city.ilike(term))
            | (PGListing.address.ilike(term))
        )
    if city:
        query = query.filter(PGListing.city.ilike(f"%{city.strip()}%"))
    if locality:
        query = query.filter(PGListing.locality.ilike(f"%{locality.strip()}%"))
    if gender:
        query = query.filter(PGListing.gender_category == gender.lower())
    if room_type:
        if room_type.lower() in ("ac", "non_ac"):
            query = query.filter(PGListing.room_type.in_([room_type.lower(), "both"]))
    if food is not None:
        query = query.filter(PGListing.food_available.is_(food))
    if min_rent is not None:
        query = query.filter(PGListing.rent_max >= min_rent)
    if max_rent is not None:
        query = query.filter(PGListing.rent_min <= max_rent)

    if sort_by == "rent_asc":
        query = query.order_by(PGListing.rent_min.asc())
    elif sort_by == "rent_desc":
        query = query.order_by(PGListing.rent_max.desc())
    elif sort_by == "trust_desc":
        query = query.order_by(PGListing.trust_score.desc())
    else:
        query = query.order_by(PGListing.created_at.desc())

    all_pgs = query.all()

    if sharing is not None:
        all_pgs = [p for p in all_pgs if sharing in (p.sharing_options or [])]

    if lat is not None and lng is not None and radius_km is not None:
        filtered = []
        for p in all_pgs:
            if p.latitude is not None and p.longitude is not None:
                if haversine_km(lat, lng, p.latitude, p.longitude) <= radius_km:
                    filtered.append(p)
        all_pgs = filtered

    fav_ids = set()
    if current_user and current_user.role == "user":
        fav_ids = {
            f.pg_id
            for f in db.query(Favourite.pg_id).filter(Favourite.user_id == current_user.id).all()
        }

    total = len(all_pgs)
    pages = max(1, math.ceil(total / limit))
    start = (page - 1) * limit
    sliced = all_pgs[start : start + limit]

    items = [
        serialize_pg(pg, favourite_ids=fav_ids, user_lat=lat, user_lng=lng)
        for pg in sliced
    ]
    return PaginatedResponse(items=items, total=total, page=page, limit=limit, pages=pages)


@router.get("/{pg_id}", response_model=PGResponse)
def get_pg_detail(
    pg_id: UUID,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    pg = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.id == pg_id)
        .first()
    )
    if pg is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PG listing not found.")

    fav_ids = set()
    if current_user and current_user.role == "user":
        fav_ids = {
            f.pg_id
            for f in db.query(Favourite.pg_id).filter(Favourite.user_id == current_user.id).all()
        }
        recent = (
            db.query(RecentlyViewed)
            .filter(RecentlyViewed.user_id == current_user.id, RecentlyViewed.pg_id == pg_id)
            .first()
        )
        if recent is None:
            db.add(RecentlyViewed(user_id=current_user.id, pg_id=pg_id))
        else:
            from app.models.engagement import utcnow

            recent.viewed_at = utcnow()
        db.commit()

    return serialize_pg(pg, favourite_ids=fav_ids)


@router.put("/{pg_id}", response_model=PGResponse)
def update_pg(
    pg_id: UUID,
    payload: PGUpdateRequest,
    current_user: User = Depends(require_role("owner")),
    db: Session = Depends(get_db),
):
    pg = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.id == pg_id)
        .first()
    )
    if pg is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PG listing not found.")
    if pg.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this PG.")

    data = payload.model_dump(exclude_unset=True)
    facilities_data = data.pop("facilities", None)
    image_urls = data.pop("image_urls", None)

    for k, v in data.items():
        setattr(pg, k, v)

    if pg.rent_max < pg.rent_min:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="rent_max must be >= rent_min.")

    if facilities_data is not None:
        if pg.facilities is None:
            pg.facilities = PGFacility(pg_id=pg.id, **facilities_data)
            db.add(pg.facilities)
        else:
            for fk, fv in facilities_data.items():
                setattr(pg.facilities, fk, fv)

    if image_urls is not None:
        db.query(PGImage).filter(PGImage.pg_id == pg.id).delete()
        for idx, url in enumerate(image_urls):
            db.add(PGImage(pg_id=pg.id, image_url=url, display_order=idx))
        db.flush()

    db.refresh(pg)
    fac_schema = PGFacilitySchema.model_validate(pg.facilities) if pg.facilities else PGFacilitySchema()
    trust = calculate_trust_score(
        contact_phone=pg.contact_phone,
        contact_email=pg.contact_email,
        address=pg.address,
        city=pg.city,
        locality=pg.locality,
        image_count=len(pg.images),
        rent_min=pg.rent_min,
        rent_max=pg.rent_max,
        room_type=pg.room_type,
        sharing_options=pg.sharing_options,
        facilities=fac_schema,
        latitude=pg.latitude,
        longitude=pg.longitude,
    )
    pg.trust_score = trust.score
    db.commit()
    db.refresh(pg)
    return serialize_pg(pg)


@router.delete("/{pg_id}", response_model=MessageResponse)
def delete_pg(
    pg_id: UUID,
    current_user: User = Depends(require_role("owner")),
    db: Session = Depends(get_db),
):
    pg = db.query(PGListing).filter(PGListing.id == pg_id).first()
    if pg is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PG listing not found.")
    if pg.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this PG.")
    db.delete(pg)
    db.commit()
    return MessageResponse(message="PG listing deleted.")


@router.post("/{pg_id}/images", response_model=List[PGImageSchema])
async def upload_images(
    pg_id: UUID,
    files: List[UploadFile] = File(...),
    current_user: User = Depends(require_role("owner")),
    db: Session = Depends(get_db),
):
    pg = db.query(PGListing).options(joinedload(PGListing.images), joinedload(PGListing.facilities)).filter(PGListing.id == pg_id).first()
    if pg is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PG listing not found.")
    if pg.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not own this PG.")

    start_order = len(pg.images)
    created: List[PGImage] = []
    for idx, f in enumerate(files):
        url = await upload_pg_image(f, str(pg.id))
        img = PGImage(pg_id=pg.id, image_url=url, display_order=start_order + idx)
        db.add(img)
        created.append(img)

    db.flush()
    db.refresh(pg)
    fac_schema = PGFacilitySchema.model_validate(pg.facilities) if pg.facilities else PGFacilitySchema()
    pg.trust_score = calculate_trust_score(
        contact_phone=pg.contact_phone,
        contact_email=pg.contact_email,
        address=pg.address,
        city=pg.city,
        locality=pg.locality,
        image_count=len(pg.images),
        rent_min=pg.rent_min,
        rent_max=pg.rent_max,
        room_type=pg.room_type,
        sharing_options=pg.sharing_options,
        facilities=fac_schema,
        latitude=pg.latitude,
        longitude=pg.longitude,
    ).score
    db.commit()
    return [PGImageSchema.model_validate(c) for c in created]
