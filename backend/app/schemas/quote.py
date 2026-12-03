from datetime import date
from pydantic import BaseModel


class DailyQuoteResponse(BaseModel):
    quote_date: date
    text: str
    author: str
    timezone: str = "Asia/Kolkata"
