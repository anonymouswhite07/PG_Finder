from fastapi import APIRouter

from app.api.v1 import auth, comparison, favourites, notifications, owner, pg, quotes, users

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(pg.router)
api_router.include_router(favourites.router)
api_router.include_router(comparison.router)
api_router.include_router(owner.router)
api_router.include_router(notifications.router)
api_router.include_router(quotes.router)
