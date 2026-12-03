from fastapi import HTTPException, Request, status

from app.core.redis_client import cache_store


def rate_limit(max_requests: int = 60, window_seconds: int = 60):
    async def dependency(request: Request) -> None:
        client_ip = request.client.host if request.client else "unknown"
        key = f"rl:{request.url.path}:{client_ip}"
        count = cache_store.increment_rate_limit(key, window_seconds)
        if count > max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please try again shortly.",
            )

    return dependency
