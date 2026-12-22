"""Accounts on ascit.koodh.com: the same accounts as on 127.be.

This site keeps no accounts itself. What the page asks about accounts and wishlists goes on to 127.be, which stays
the only place with passwords, codes and saved results. The session cookie comes back without a domain, so the
browser keeps it for this site only: someone signs in once on each site. Other cookies
and logins are not sent along.
"""
import logging
from urllib.parse import urlsplit

import httpx
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

import accounts

logger = logging.getLogger(__name__)

HOME = "127.be"
PATHS = ("/api/account", "/api/wishlists")
METHODS = ("GET", "POST", "PUT", "DELETE")
MAX_BODY = 1_000_000  # more than the largest photo or result
SEND = ("content-type", "x-list-key", "x-forwarded-for")
GIVE_BACK = ("content-type", "cache-control", "x-content-type-options", "x-robots-tag", "retry-after")


def problem(status: int, detail: str) -> JSONResponse:
    return JSONResponse({"detail": detail}, status, headers={"Cache-Control": "no-store"})


class SharedAccounts:
    """ASGI middleware. has_wishlist(id) says whether a wishlist was made here, before the sites shared them."""

    def __init__(self, app, site: str, has_wishlist, transport=None):
        self.app = app
        self.has_wishlist = has_wishlist
        # Both sites are on one server, and a container cannot reach that by its public address. The VDC always lets
        # it reach its own site, so we connect there and ask for 127.be. The certificate is checked for 127.be.
        self.server = f"https://{site}"
        # Not an httpx client: that remembers cookies, and could hand one visitor the session of another
        self.transport = transport or httpx.AsyncHTTPTransport(limits=httpx.Limits(max_connections=50, keepalive_expiry=30))

    async def __call__(self, scope, receive, send):
        path = scope.get("path", "")
        if scope["type"] != "http" or not any(path == p or path.startswith(p + "/") for p in PATHS):
            return await self.app(scope, receive, send)
        if path.startswith("/api/wishlists/") and await self.has_wishlist(path.split("/")[3]):
            return await self.app(scope, receive, send)
        response = await self.forward(Request(scope, receive))
        await response(scope, receive, send)

    async def forward(self, request: Request) -> Response:
        if request.method not in METHODS:
            return problem(405, "method")
        # Other sites under koodh.com count as the same site for a cookie, so we look at where the question comes from
        origin = request.headers.get("origin")
        if request.method != "GET" and origin and urlsplit(origin).netloc != request.headers.get("host"):
            return problem(403, "origin")
        body = b""
        async for part in request.stream():
            body += part
            if len(body) > MAX_BODY:
                return problem(413, "too_large")
        headers = {name: request.headers[name] for name in SEND if name in request.headers}
        cookies = [f"{name}={request.cookies[name]}" for name in (accounts.COOKIE, accounts.SIGNED_IN) if name in request.cookies]
        if cookies:
            headers["cookie"] = "; ".join(cookies)
        try:
            # The path as it came in, so nothing in it changes meaning on the way
            path = request.scope.get("raw_path", request.url.path.encode()).decode("ascii")
            question = httpx.Request(
                request.method, self.server + path + (f"?{request.url.query}" if request.url.query else ""),
                content=body, headers={**headers, "host": HOME},
                extensions={"sni_hostname": HOME, "timeout": httpx.Timeout(20).as_dict()})
            answer = await self.transport.handle_async_request(question)
            await answer.aread()
        except (httpx.HTTPError, httpx.InvalidURL, UnicodeDecodeError):
            logger.exception("127.be did not answer about accounts")
            return problem(502, "failed")
        response = Response(answer.content, answer.status_code, {n: answer.headers[n] for n in GIVE_BACK if n in answer.headers})
        for cookie in answer.headers.get_list("set-cookie"):
            response.headers.append("set-cookie", cookie)
        return response
