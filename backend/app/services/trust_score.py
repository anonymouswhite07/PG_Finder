from typing import List, Optional

from app.schemas.pg import PGFacilitySchema, TrustScoreBreakdown


def calculate_trust_score(
    *,
    contact_phone: Optional[str],
    contact_email: Optional[str],
    address: Optional[str],
    city: Optional[str],
    locality: Optional[str],
    image_count: int,
    rent_min: Optional[int],
    rent_max: Optional[int],
    room_type: Optional[str],
    sharing_options: Optional[List[int]],
    facilities: Optional[PGFacilitySchema],
    latitude: Optional[float],
    longitude: Optional[float],
) -> TrustScoreBreakdown:
    """
    Calculate PG Trust Score (0-100) based purely on listing completeness.
    Never claims legal or physical verification.
    """
    score = 0
    missing: List[str] = []

    # 1. Contact information (15 pts)
    if contact_phone and contact_email:
        score += 15
    elif contact_phone or contact_email:
        score += 8
        missing.append("Complete both phone and email contact details")
    else:
        missing.append("Add PG contact phone and email")

    # 2. Address completeness (15 pts)
    if address and len(address.strip()) >= 10 and city and locality:
        score += 15
    else:
        if address and city:
            score += 8
        missing.append("Provide full street address, locality, and city")

    # 3. Photograph availability (20 pts)
    if image_count >= 3:
        score += 20
    elif image_count >= 1:
        score += 10
        missing.append(f"Upload {3 - image_count} more PG photo(s) (3+ recommended)")
    else:
        missing.append("Upload at least 3 PG photographs")

    # 4. Rent information (15 pts)
    if rent_min and rent_max and rent_max >= rent_min:
        score += 15
    else:
        missing.append("Specify a valid monthly rent range")

    # 5. Facilities information (15 pts)
    has_any_facility = bool(
        facilities
        and (
            facilities.wifi
            or facilities.washing_machine
            or facilities.parking
            or facilities.power_backup
            or facilities.cctv
            or facilities.housekeeping
            or len(facilities.other_facilities) > 0
        )
    )
    if room_type and sharing_options and len(sharing_options) > 0 and has_any_facility:
        score += 15
    else:
        if room_type and sharing_options:
            score += 8
        missing.append("Specify room type, sharing options, and amenities")

    # 6. Location coordinates (20 pts)
    if latitude is not None and longitude is not None:
        score += 20
    else:
        missing.append("Pin exact map coordinates (latitude & longitude)")

    return TrustScoreBreakdown(
        score=min(score, 100),
        max_score=100,
        missing_items=missing,
    )
