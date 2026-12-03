from datetime import date, datetime
from typing import List, Tuple
from zoneinfo import ZoneInfo

from sqlalchemy.orm import Session

from app.models.notification import DailyQuote
from app.schemas.quote import DailyQuoteResponse

IST = ZoneInfo("Asia/Kolkata")

BUILTIN_QUOTES: List[Tuple[str, str]] = [
    ("Every great journey begins with a single step and a safe place to rest.", "PG Finder Daily"),
    ("Small daily improvements over time lead to stunning results.", "Robin Sharma"),
    ("Your environment shapes your focus; choose spaces that lift you up.", "PG Finder Daily"),
    ("Success is the sum of small efforts, repeated day in and day out.", "Robert Collier"),
    ("Dream big, start small, but most of all, start today.", "Simon Sinek"),
    ("Discipline is choosing between what you want now and what you want most.", "Abraham Lincoln"),
    ("Opportunities don't happen. You create them.", "Chris Grosser"),
    ("A new city is not a barrier; it is a fresh canvas for your ambitions.", "PG Finder Daily"),
    ("Stay patient and trust your journey. Every chapter builds your story.", "PG Finder Daily"),
    ("The secret of getting ahead is getting started.", "Mark Twain"),
    ("Work hard in silence, let your success make the noise.", "Frank Ocean"),
    ("Comfort fuels consistency; consistency fuels achievement.", "PG Finder Daily"),
    ("Believe you can and you're halfway there.", "Theodore Roosevelt"),
    ("Focus on progress, not perfection.", "Bill Phillips"),
    ("Your future is created by what you do today, not tomorrow.", "Robert Kiyosaki"),
    ("Great things never come from comfort zones — except a good night's sleep.", "PG Finder Daily"),
    ("Don't watch the clock; do what it does. Keep going.", "Sam Levenson"),
    ("Hardships often prepare ordinary people for an extraordinary destiny.", "C.S. Lewis"),
    ("Action is the foundational key to all success.", "Pablo Picasso"),
    ("Make each day your masterpiece.", "John Wooden"),
    ("Push yourself, because no one else is going to do it for you.", "PG Finder Daily"),
    ("The harder you work for something, the greater you'll feel when you achieve it.", "PG Finder Daily"),
    ("Wake up with determination. Go to bed with satisfaction.", "PG Finder Daily"),
    ("Do something today that your future self will thank you for.", "Sean Patrick Flanery"),
    ("Little by little, one travels far.", "J.R.R. Tolkien"),
    ("It always seems impossible until it's done.", "Nelson Mandela"),
    ("Keep your face always toward the sunshine—and shadows will fall behind you.", "Walt Whitman"),
    ("Success doesn't just find you. You have to go out and get it.", "PG Finder Daily"),
    ("Strength grows in the moments when you think you can't go on but keep going anyway.", "PG Finder Daily"),
    ("Be stronger than your excuses.", "PG Finder Daily"),
]


def get_ist_today() -> date:
    return datetime.now(IST).date()


def get_today_quote(db: Session) -> DailyQuoteResponse:
    today = get_ist_today()
    row = db.query(DailyQuote).filter(DailyQuote.quote_date == today).first()
    if row is None:
        idx = today.toordinal() % len(BUILTIN_QUOTES)
        text, author = BUILTIN_QUOTES[idx]
        row = DailyQuote(quote_date=today, text=text, author=author)
        db.add(row)
        db.commit()
        db.refresh(row)
    return DailyQuoteResponse(
        quote_date=row.quote_date,
        text=row.text,
        author=row.author,
        timezone="Asia/Kolkata",
    )
