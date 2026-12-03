import time
from typing import Dict, Optional, Tuple

import redis

from app.core.config import get_settings

settings = get_settings()


class CacheAndRateLimitStore:
    """Redis-backed store with automatic in-memory fallback for local/test runs."""

    def __init__(self, redis_url: str):
        self._client: Optional[redis.Redis] = None
        self._memory_kv: Dict[str, Tuple[str, Optional[float]]] = {}
        self._memory_counters: Dict[str, Tuple[int, float]] = {}
        try:
            client = redis.Redis.from_url(
                redis_url, decode_responses=True, socket_connect_timeout=1
            )
            client.ping()
            self._client = client
        except Exception:
            self._client = None

    @property
    def is_redis_connected(self) -> bool:
        return self._client is not None

    def set_value(self, key: str, value: str, ttl_seconds: Optional[int] = None) -> None:
        if self._client is not None:
            try:
                self._client.set(key, value, ex=ttl_seconds)
                return
            except Exception:
                pass
        expires_at = time.time() + ttl_seconds if ttl_seconds else None
        self._memory_kv[key] = (value, expires_at)

    def get_value(self, key: str) -> Optional[str]:
        if self._client is not None:
            try:
                return self._client.get(key)
            except Exception:
                pass
        item = self._memory_kv.get(key)
        if not item:
            return None
        val, expires_at = item
        if expires_at is not None and time.time() > expires_at:
            self._memory_kv.pop(key, None)
            return None
        return val

    def delete_value(self, key: str) -> None:
        if self._client is not None:
            try:
                self._client.delete(key)
                return
            except Exception:
                pass
        self._memory_kv.pop(key, None)

    def increment_rate_limit(self, key: str, window_seconds: int) -> int:
        if self._client is not None:
            try:
                pipe = self._client.pipeline()
                pipe.incr(key)
                pipe.expire(key, window_seconds, nx=True)
                count, _ = pipe.execute()
                return int(count)
            except Exception:
                pass
        now = time.time()
        count, reset_at = self._memory_counters.get(key, (0, now + window_seconds))
        if now > reset_at:
            count = 0
            reset_at = now + window_seconds
        count += 1
        self._memory_counters[key] = (count, reset_at)
        return count


cache_store = CacheAndRateLimitStore(settings.REDIS_URL)
