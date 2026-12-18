import time
from typing import Optional
import redis.asyncio as aioredis
from app.core.config import settings

redis_client: Optional[aioredis.Redis] = None


async def get_redis() -> aioredis.Redis:
    global redis_client
    if redis_client is None:
        redis_client = aioredis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True,
        )
    return redis_client


async def close_redis() -> None:
    global redis_client
    if redis_client is not None:
        try:
            await redis_client.close()
        except Exception:
            pass
        redis_client = None


async def check_rate_limit(
    key: str, max_requests: int = 20, window_seconds: int = 60
) -> tuple[bool, int]:
    try:
        r = await get_redis()
        current_ts = int(time.time())
        pipeline = r.pipeline()
        pipeline.zremrangebyscore(key, 0, current_ts - window_seconds)
        pipeline.zcard(key)
        pipeline.zadd(key, {str(current_ts): current_ts})
        pipeline.expire(key, window_seconds)
        results = await pipeline.execute()

        request_count = results[1]
        if request_count >= max_requests:
            return False, 0
        return True, max(0, max_requests - request_count - 1)
    except Exception:
        return True, max_requests
