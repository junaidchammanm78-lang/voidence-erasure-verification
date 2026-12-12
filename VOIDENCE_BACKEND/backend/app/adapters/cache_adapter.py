import time
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from app.adapters.base_adapter import BaseStorageAdapter
from app.core.constants import StorageLayer

class CacheAdapter(BaseStorageAdapter):
    # Class-level simulated fast cache store
    _cache_store: Dict[str, Dict[str, Any]] = {
        "cache:record:SYN-REC-001": {
            "record_id": "SYN-REC-001",
            "content": "User requested balance transfer instructions for account ending in 4192.",
            "ttl_seconds": 86400,
            "cached_at": "2026-11-19T08:30:00Z",
            "is_evicted": False,
        },
        "cache:record:SYN-REC-003": {
            "record_id": "SYN-REC-003",
            "content": "Session login token refresh from IP 192.0.2.45.",
            "ttl_seconds": 3600,
            "cached_at": "2026-11-19T09:00:00Z",
            "is_evicted": True,
        },
    }

    def __init__(self):
        super().__init__(
            layer_id=StorageLayer.CACHE_FAST_LOOKUP,
            name="In-Memory Rapid Cache Adapter",
        )

    def _make_key(self, record_id: str) -> str:
        return f"cache:record:{record_id}"

    def record_exists(self, record_id: str) -> bool:
        key = self._make_key(record_id)
        entry = self._cache_store.get(key)
        return entry is not None and not entry.get("is_evicted", False)

    def query_residual(self, record_id: str) -> Dict[str, Any]:
        start = time.perf_counter()
        key = self._make_key(record_id)
        entry = self._cache_store.get(key)
        latency_ms = max(1, int((time.perf_counter() - start) * 1000))

        if entry and not entry.get("is_evicted", False):
            # Residual cache hit! Key was not invalidated on deletion!
            return {
                "found": True,
                "latency_ms": latency_ms,
                "raw_response": {
                    "cache_key": key,
                    "hit": True,
                    "ttl_remaining_seconds": entry.get("ttl_seconds", 3600),
                    "cached_payload": entry.get("content"),
                },
                "explanation": f"Residual cache key '{key}' still persists in memory with active TTL. Application cache was not invalidated upon deletion.",
            }
        else:
            # Cache miss or already evicted
            return {
                "found": False,
                "latency_ms": latency_ms,
                "raw_response": {
                    "cache_key": key,
                    "hit": False,
                    "status": "EVICTED_OR_EXPIRED",
                },
                "explanation": f"Cache key '{key}' returned negative (miss or evicted). No fast-access cache residual detected.",
            }

    def purge(self, record_id: str) -> bool:
        key = self._make_key(record_id)
        if key in self._cache_store:
            self._cache_store[key]["is_evicted"] = True
            return True
        return False

    def put_cache(self, record_id: str, content: str, ttl_seconds: int = 86400) -> None:
        key = self._make_key(record_id)
        self._cache_store[key] = {
            "record_id": record_id,
            "content": content,
            "ttl_seconds": ttl_seconds,
            "cached_at": datetime.now(timezone.utc).isoformat(),
            "is_evicted": False,
        }

    def health_check(self) -> Dict[str, Any]:
        return {
            "status": "HEALTHY",
            "layer_id": self.layer_id.value,
            "name": self.name,
            "cached_keys_count": len([k for k, v in self._cache_store.items() if not v.get("is_evicted")]),
        }
