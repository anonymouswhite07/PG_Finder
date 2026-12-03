import math
from typing import Optional, Set
from uuid import UUID

from app.models.pg import PGListing
from app.schemas.pg import PGFacilitySchema, PGImageSchema, PGResponse
from app.services.trust_score import calculate_trust_score


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(d_lon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(r * c, 2)


def serialize_pg(
    pg: PGListing,
    *,
    favourite_ids: Optional[Set[UUID]] = None,
    user_lat: Optional[float] = None,
    user_lng: Optional[float] = None,
) -> PGResponse:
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
    distance = None
    if (
        user_lat is not None
        and user_lng is not None
        and pg.latitude is not None
        and pg.longitude is not None
    ):
        distance = haversine_km(user_lat, user_lng, pg.latitude, pg.longitude)

    return PGResponse(
        id=pg.id,
        owner_id=pg.owner_id,
        name=pg.name,
        contact_phone=pg.contact_phone,
        contact_email=pg.contact_email,
        address=pg.address,
        city=pg.city,
        locality=pg.locality,
        latitude=pg.latitude,
        longitude=pg.longitude,
        rent_min=pg.rent_min,
        rent_max=pg.rent_max,
        gender_category=pg.gender_category,
        room_type=pg.room_type,
        food_available=pg.food_available,
        sharing_options=pg.sharing_options or [],
        description=pg.description,
        trust_score=trust.score,
        trust_breakdown=trust,
        is_published=pg.is_published,
        images=[PGImageSchema.model_validate(img) for img in pg.images],
        facilities=fac_schema,
        is_favourite=(pg.id in favourite_ids) if favourite_ids else False,
        distance_km=distance,
        created_at=pg.created_at,
        updated_at=pg.updated_at,
    )
