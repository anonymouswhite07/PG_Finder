from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.quote import DailyQuoteResponse
from app.services.quote_service import get_today_quote

router = APIRouter(prefix="/quotes", tags=["Daily Quotes"])


@router.get("/today", response_model=DailyQuoteResponse)
def today_quote(db: Session = Depends(get_db)):
    return get_today_quote(db)
