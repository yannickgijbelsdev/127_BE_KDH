"""Limits on attempts, counted in memory (per worker process)."""
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request


def address_of(request: Request) -> str:
    """Where a request comes from. The client can set this header, so never rely on it alone."""
    return (request.headers.get("x-forwarded-for") or "").split(",")[0].strip()[:64] or (request.client.host if request.client else "")


class FailureLimiter:
    """Counts failed attempts per key."""

    def __init__(self, max_failures: int, window_seconds: int):
        self.max_failures = max_failures
        self.window = window_seconds
        self.failures = defaultdict(deque)
        self.cleaned = 0.0

    def _clean(self, now: float):
        """Forgets old failures. Now and then, so many different keys do not make every check slow."""
        if now - self.cleaned < 30:
            return
        self.cleaned = now
        for key in list(self.failures):
            entries = self.failures[key]
            while entries and now - entries[0] > self.window:
                entries.popleft()
            if not entries:
                del self.failures[key]

    def check(self, key: str):
        now = time.monotonic()
        self._clean(now)
        if sum(now - moment <= self.window for moment in self.failures.get(key, ())) >= self.max_failures:
            raise HTTPException(
                status_code=429,
                detail="Too many failed attempts. Try again later.",
                headers={"Retry-After": str(self.window)},
            )

    def fail(self, key: str):
        entries = self.failures[key]
        entries.append(time.monotonic())
        while len(entries) > self.max_failures:
            entries.popleft()

    def reset(self, key: str):
        self.failures.pop(key, None)
