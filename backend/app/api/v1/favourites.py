from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_role
from app.core.database import get_db
from app.models.engagement import Favourite
from app.models.pg import PGListing
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.pg import PGResponse
from app.services.pg_service import serialize_pg

router = APIRouter(prefix="/favourites", tags=["Favourites"])


@router.post("/{pg_id}", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def add_favourite(
    pg_id: UUID,
    current_user: User = Depends(require_role("user")),
    db: Session = Depends(get_db),
):
    pg = db.query(PGListing).filter(PGListing.id == pg_id).first()
    if pg is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PG listing not found.")

    existing = (
        db.query(Favourite)
        .filter(Favourite.user_id == current_user.id, Favourite.pg_id == pg_id)
        .first()
    )
    if existing is None:
        db.add(Favourite(user_id=current_user.id, pg_id=pg_id))
        db.commit()
    return MessageResponse(message="PG added to favourites.")


@router.delete("/{pg_id}", response_model=MessageResponse)
def remove_favourite(
    pg_id: UUID,
    current_user: User = Depends(require_role("user")),
    db: Session = Depends(get_db),
):
    fav = (
        db.query(Favourite)
        .filter(Favourite.user_id == current_user.id, Favourite.pg_id == pg_id)
        .first()
    )
    if fav is not None:
        db.delete(fav)
        db.commit()
    return MessageResponse(message="PG removed from favourites.")


@router.get("", response_model=List[PGResponse])
def list_favourites(
    current_user: User = Depends(require_role("user")),
    db: Session = Depends(get_db),
):
    favs = (
        db.query(Favourite)
        .filter(Favourite.user_id == current_user.id)
        .order_by(Favourite.created_at.desc())
        .all()
    )
    pg_ids = [f.pg_id for f in favs]
    if not pg_ids:
        return []

    pgs = (
        db.query(PGListing)
        .options(joinedload(PGListing.images), joinedload(PGListing.facilities))
        .filter(PGListing.id.in_(pg_ids))
        .all()
    )
    fav_set = set(pg_ids)
    pg_map = {p.id: p for p in pgs}
    return [serialize_pg(pg_map[pid], favourite_ids=fav_set) for pid in pg_ids if pid in pg_map]
