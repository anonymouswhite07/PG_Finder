from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_role
from app.core.database import get_db
from app.models.engagement import Favourite, ListingComparison
from app.models.pg import PGListing
from app.models.user import User
from app.schemas.pg import ComparisonRequest, ComparisonResponse
from app.services.pg_service import serialize_pg

router = APIRouter(prefix="/comparison", tags=["Comparison"])


@router.post("", response_model=ComparisonResponse)
def save_comparison(
    payload: ComparisonRequest,
    current_user: User = Depends(require_role("user")),
    db: Session = Depends(get_db),
):
    pgs = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.id.in_(payload.pg_ids))
        .all()
    )
    if len(pgs) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please select at least 2 valid PG listings to compare.",
        )

    str_ids = [str(p) for p in payload.pg_ids]
    comp = (
        db.query(ListingComparison)
        .filter(ListingComparison.user_id == current_user.id)
        .first()
    )
    if comp is None:
        comp = ListingComparison(user_id=current_user.id, pg_ids=str_ids)
        db.add(comp)
    else:
        comp.pg_ids = str_ids
    db.commit()

    fav_ids = {
        f.pg_id
        for f in db.query(Favourite.pg_id).filter(Favourite.user_id == current_user.id).all()
    }
    pg_map = {p.id: p for p in pgs}
    items = [serialize_pg(pg_map[pid], favourite_ids=fav_ids) for pid in payload.pg_ids if pid in pg_map]
    return ComparisonResponse(items=items)


@router.get("", response_model=ComparisonResponse)
def get_comparison(
    current_user: User = Depends(require_role("user")),
    db: Session = Depends(get_db),
):
    comp = (
        db.query(ListingComparison)
        .filter(ListingComparison.user_id == current_user.id)
        .first()
    )
    if comp is None or not comp.pg_ids:
        return ComparisonResponse(items=[])

    uuids = [UUID(x) for x in comp.pg_ids]
    pgs = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.id.in_(uuids))
        .all()
    )
    fav_ids = {
        f.pg_id
        for f in db.query(Favourite.pg_id).filter(Favourite.user_id == current_user.id).all()
    }
    pg_map = {p.id: p for p in pgs}
    items = [serialize_pg(pg_map[pid], favourite_ids=fav_ids) for pid in uuids if pid in pg_map]
    return ComparisonResponse(items=items)
