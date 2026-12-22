"""Limits on attempts, counted in memory (per worker process)."""
import time
from collections import defaultdict, deque

from fastapi import HTTPException


class FailureLimiter:
    """Counts failed attempts per key."""

    def __init__(self, max_failures: int, window_seconds: int):
        self.max_failures = max_failures
        self.window = window_seconds
        self.failures = defaultdict(deque)

    def _prune(self, now: float):
        for key in list(self.failures):
            entries = self.failures[key]
            while entries and now - entries[0] > self.window:
                entries.popleft()
            if not entries:
                del self.failures[key]

    def check(self, key: str):
        self._prune(time.monotonic())
        if len(self.failures.get(key, ())) >= self.max_failures:
            raise HTTPException(
                status_code=429,
                detail="Too many failed attempts. Try again later.",
                headers={"Retry-After": str(self.window)},
            )

    def fail(self, key: str):
        self.failures[key].append(time.monotonic())

    def reset(self, key: str):
        self.failures.pop(key, None)
