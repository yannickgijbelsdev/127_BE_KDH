"""Accounts of visitors of 127.be: signing in with two steps, favourite tools, saved results, badges and a photo.

Separate from the users of 127 Autosoft (collection `users`): these accounts have no roles and no admin.
Two-step verification is set up the first time someone signs in. Nobody gets in without it, and it cannot be
switched off. An account where that never happens holds nothing yet, and is removed after a week.

Collections
  accounts          _id = e-mail address in lower case, so an address can only have one account
  account_usernames _id = user name in lower case, so a name can only be taken once
  account_signups   first sign-ins that still wait for the code from the app, removed after 30 minutes
  account_sessions  _id = SHA-256 of the session cookie, removed when it expires
  account_results   saved results
"""
import asyncio
import hashlib
import hmac
import io
import json
import logging
import re
import secrets
import time
import uuid
from datetime import datetime, timedelta, timezone
from typing import List, Literal, Optional

import bcrypt
import pyotp
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from PIL import Image, ImageOps
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator
from pymongo.errors import DuplicateKeyError

import badges
import wishlists
from domain_info import Limiter
from limits import FailureLimiter, address_of

logger = logging.getLogger(__name__)

COOKIE = "k_session"
SIGNED_IN = "k_signed_in"  # readable by the page, holds no secret: only then does it ask who is signed in
SESSION_DAYS = 30
SIGNUP_MINUTES = 30
UNUSED_DAYS = 7  # an account nobody ever signed in to
RECOVERY_CODES = 8
MIN_PASSWORD, MAX_PASSWORD_BYTES = 12, 72  # bcrypt only looks at the first 72 bytes
MAX_RESULTS = 300
MAX_RESULT_BYTES = 400_000
MAX_ALL_RESULTS_BYTES = 40_000_000  # everything one account saved
MAX_PHOTO_BYTES = 900_000
MAX_PHOTO_PIXELS = 5_000_000  # the pages send at most 1000 x 1000
PHOTO_SIZE = 256
TOOL_ID = r"[a-z0-9-]{1,60}"
PNG = "data:image/png;base64,"

# Wrong passwords count per address first, so a stranger who knows an e-mail address cannot keep its owner out.
# X-Forwarded-For can be set by the client, so there is a limit for the whole account as well.
password_limiter = FailureLimiter(max_failures=10, window_seconds=15 * 60)
account_password_limiter = FailureLimiter(max_failures=100, window_seconds=15 * 60)
# Wrong codes, per account. Only who knows the password (or a back-up code) gets this far.
sign_in_limiter = FailureLimiter(max_failures=10, window_seconds=15 * 60)
signup_limiter = Limiter(10, 3600)
all_signups_limiter = Limiter(200, 3600)
photo_limiter = Limiter(20, 3600)


def now() -> datetime:
    return datetime.now(timezone.utc)


def sha(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


def past(moment: datetime) -> bool:
    """MongoDB gives back moments in UTC without saying so."""
    return (moment if moment.tzinfo else moment.replace(tzinfo=timezone.utc)) <= now()


async def hash_password(password: str) -> str:
    return (await asyncio.to_thread(bcrypt.hashpw, password.encode(), bcrypt.gensalt())).decode()


# Compared against when the account does not exist, so the time it takes does not tell
NO_PASSWORD = bcrypt.hashpw(secrets.token_bytes(16), bcrypt.gensalt()).decode()


async def password_ok(password: str, hashed: str) -> bool:
    return await asyncio.to_thread(bcrypt.checkpw, password.encode()[:MAX_PASSWORD_BYTES], hashed.encode())


def code_step(secret: str, code: str) -> Optional[int]:
    """The half minute a code from the app belongs to, or None when it is wrong. One step early or late is fine."""
    code = re.sub(r"\s", "", code)
    if not re.fullmatch(r"[0-9]{6}", code):
        return None
    current = int(time.time()) // 30
    for step in (current, current - 1, current + 1):
        if hmac.compare_digest(pyotp.TOTP(secret).at(step * 30), code):
            return step
    return None


def new_recovery_codes() -> List[str]:
    letters = "abcdefghjkmnpqrstuvwxyz23456789"
    return ["-".join("".join(secrets.choice(letters) for _ in range(4)) for _ in range(4)) for _ in range(RECOVERY_CODES)]


def recovery_hash(code: str) -> str:
    return sha(re.sub(r"[^a-z0-9]", "", code.lower()))


def app_link(email: str, secret: str) -> str:
    return pyotp.TOTP(secret).provisioning_uri(name=email, issuer_name="127.be")


def open_photo(data: bytes) -> Image.Image:
    """Only the pixels of a photo, so nothing else in the file (such as a location) stays."""
    with Image.open(io.BytesIO(data), formats=("JPEG", "PNG", "WEBP")) as image:
        if image.width * image.height > MAX_PHOTO_PIXELS:
            raise ValueError("too large")
        image = ImageOps.exif_transpose(image).convert("RGBA")
        flat = Image.new("RGBA", image.size, "white")
        flat.alpha_composite(image)
        return flat.convert("RGB")


def make_photo(data: bytes) -> bytes:
    """A small square JPEG."""
    out = io.BytesIO()
    ImageOps.fit(open_photo(data), (PHOTO_SIZE, PHOTO_SIZE)).save(out, "JPEG", quality=86)
    return out.getvalue()


def check_password(password: str) -> str:
    if len(password) < MIN_PASSWORD or len(password.encode()) > MAX_PASSWORD_BYTES:
        raise ValueError("password length")
    return password


class Strict(BaseModel):
    model_config = {"extra": "forbid"}


def person_name(name: str) -> str:
    name = re.sub(r"\s+", " ", name).strip()
    if not name:
        raise ValueError("empty")
    return name


class Person(Strict):
    first_name: str = Field(max_length=60)
    last_name: str = Field(max_length=60)
    # No @, so it can never look like the e-mail address of somebody else
    username: str = Field(pattern=r"^[A-Za-z0-9][A-Za-z0-9._-]{2,29}$")

    _names = field_validator("first_name", "last_name")(person_name)


class SignUp(Person):
    email: EmailStr = Field(max_length=200)
    password: str = Field(max_length=200)

    _password = field_validator("password")(check_password)


class SetUpCode(Strict):
    setup: str = Field(max_length=100)
    code: str = Field(max_length=20)


class SignIn(Strict):
    login: str = Field(min_length=1, max_length=200)  # e-mail address or user name
    password: str = Field(max_length=200)
    code: str = Field(default="", max_length=40)


class Reset(Strict):
    login: str = Field(min_length=1, max_length=200)
    recovery_code: str = Field(max_length=40)
    code: str = Field(max_length=20)
    password: str = Field(max_length=200)

    _password = field_validator("password")(check_password)


class Proof(Strict):
    """Asked again before anything that touches the security of the account."""
    password: str = Field(max_length=200)
    code: str = Field(max_length=40)


class NewPassword(Proof):
    new_password: str = Field(max_length=200)

    _password = field_validator("new_password")(check_password)


class AppCode(Strict):
    code: str = Field(max_length=20)


class Block(Strict):
    """A piece of a saved result: what was filled in, a line of the answer, or a picture."""
    kind: Literal["input", "text", "image"]
    label: str = Field(default="", max_length=300)
    value: str

    @model_validator(mode="after")
    def only_png(self):
        if self.kind == "image" and not re.fullmatch(re.escape(PNG) + r"[A-Za-z0-9+/=]+", self.value):
            raise ValueError("image")
        return self


class Control(Strict):
    """How a field or choice of the tool stood, to open the tool again the same way."""
    key: str = Field(max_length=200)
    value: Optional[str] = None
    on: Optional[bool] = None


class NewResult(Strict):
    tool: str = Field(pattern=f"^{TOOL_ID}$")
    title: str = Field(min_length=1, max_length=120)
    blocks: List[Block] = Field(min_length=1, max_length=2000)
    controls: List[Control] = Field(default=[], max_length=1000)

    @model_validator(mode="after")
    def not_too_large(self):
        if len(json.dumps(self.model_dump(), ensure_ascii=False).encode("utf-8", "replace")) > MAX_RESULT_BYTES:
            raise ValueError("too large")
        return self


class Title(Strict):
    title: str = Field(min_length=1, max_length=120)


class Activity(Strict):
    tool: str = Field(pattern=f"^{TOOL_ID}$")
    what: Literal["used", "shared"]


def result_out(doc: dict) -> dict:
    return {"id": doc["_id"], "tool": doc["tool"], "title": doc["title"], "preview": doc["preview"], "created_at": doc["created_at"]}


def preview_of(blocks: List[Block]) -> str:
    parts = [f"{b.label}: {b.value}" if b.label else b.value for b in blocks if b.kind != "image" and b.value.strip()]
    return " · ".join(re.sub(r"\s+", " ", p) for p in parts)[:200]


async def make_indexes(db):
    """Lets MongoDB clean up by itself. The code also checks the times, so it is not a problem when this fails."""
    try:
        await db.accounts.create_index("expires_at", expireAfterSeconds=0)
        await db.account_usernames.create_index("expires_at", expireAfterSeconds=0)
        await db.account_signups.create_index("expires_at", expireAfterSeconds=0)
        await db.account_sessions.create_index("expires_at", expireAfterSeconds=0)
        await db.account_sessions.create_index("account")
        await db.account_results.create_index([("account", 1), ("created_at", -1)])
    except Exception:
        logger.exception("Could not make the indexes for accounts")


async def signed_in_account(db, request: Request) -> Optional[dict]:
    token = request.cookies.get(COOKIE)
    session = token and await db.account_sessions.find_one({"_id": sha(token)})
    if not session or past(session["expires_at"]):
        return None
    return await db.accounts.find_one({"id": session["account"]})


def make_router(get_db) -> APIRouter:
    """get_db gives the database at the moment of the request."""

    def private(response: Response):
        response.headers["Cache-Control"] = "no-store"

    router = APIRouter(prefix="/api/account", dependencies=[Depends(private)])

    async def current(request: Request) -> dict:
        account = await signed_in_account(get_db(), request)
        if not account:
            raise HTTPException(status_code=401, detail="signed_out")
        return account

    def public(account: dict) -> dict:
        return {
            "email": account["_id"],
            "name": f"{account['first_name']} {account['last_name']}" if account.get("username") else account["name"],
            # Accounts from the first hours have one name, and no user name until someone fills it in
            "first_name": account.get("first_name"),
            "last_name": account.get("last_name"),
            "username": account.get("username"),
            "photo": account.get("photo_version"),
            "level": badges.level(account),
            "favorites": account["favorites"],
            "recovery_codes_left": len(account["recovery"]),
            "created_at": account["created_at"],
        }

    async def start_session(response: Response, account: dict):
        token = secrets.token_urlsafe(32)
        await get_db().account_sessions.insert_one({
            "_id": sha(token), "account": account["id"], "created_at": now(), "expires_at": now() + timedelta(days=SESSION_DAYS),
        })
        # Strict: another website can never act for someone who is signed in here
        keep = {"max_age": SESSION_DAYS * 86400, "path": "/", "secure": True, "samesite": "strict"}
        response.set_cookie(COOKIE, token, httponly=True, **keep)
        response.set_cookie(SIGNED_IN, "1", **keep)

    def clear_cookies(response: Response):
        response.delete_cookie(COOKIE, path="/", secure=True, httponly=True, samesite="strict")
        response.delete_cookie(SIGNED_IN, path="/", secure=True, samesite="strict")

    async def use_app_code(account: dict, code: str) -> bool:
        """A code works once, also within its half minute."""
        step = code_step(account["totp"], code)
        if step is None:
            return False
        done = await get_db().accounts.update_one({"_id": account["_id"], "last_step": {"$lt": step}}, {"$set": {"last_step": step}})
        return done.modified_count == 1

    async def use_recovery_code(account: dict, code: str) -> bool:
        hashed = recovery_hash(code)
        done = await get_db().accounts.update_one({"_id": account["_id"], "recovery": hashed}, {"$pull": {"recovery": hashed}})
        return done.modified_count == 1

    async def use_code(account: dict, code: str) -> bool:
        return await use_app_code(account, code) or await use_recovery_code(account, code)

    def may_try(key: str, request: Request):
        password_limiter.check(f"{key} {address_of(request)}")
        account_password_limiter.check(key)

    def wrong_password(key: str, request: Request):
        password_limiter.fail(f"{key} {address_of(request)}")
        account_password_limiter.fail(key)

    async def prove(account: dict, proof: Proof, request: Request):
        """Password and code, both right."""
        may_try(account["_id"], request)
        sign_in_limiter.check(account["_id"])
        if not await password_ok(proof.password, account["password"]):
            wrong_password(account["_id"], request)
            raise HTTPException(status_code=403, detail="wrong_password")
        if not await use_code(account, proof.code):
            sign_in_limiter.fail(account["_id"])
            raise HTTPException(status_code=403, detail="wrong_code")
        sign_in_limiter.reset(account["_id"])

    async def find_login(login: str) -> Optional[dict]:
        login = login.strip().lower()
        if "@" not in login:
            taken = await get_db().account_usernames.find_one({"_id": login})
            account = taken and await get_db().accounts.find_one({"id": taken["account"]})
        else:
            account = await get_db().accounts.find_one({"_id": login})
        return account if account and not unused(account, expired=True) else None

    def unused(account: dict, expired=False) -> bool:
        """Never signed in to. With expired: and the week is over, but MongoDB has not cleaned up yet."""
        return not account["totp"] and (not expired or past(account["expires_at"]))

    async def take_username(username: str, account_id: str, before: Optional[str] = None, expires_at: Optional[datetime] = None):
        """before: the account this name may be taken over from, which is replaced by the new one."""
        names, key = get_db().account_usernames, username.lower()
        doc = {"account": account_id, **({"expires_at": expires_at} if expires_at else {})}
        await names.delete_one({"_id": key, "expires_at": {"$lte": now()}})
        try:
            await names.insert_one({"_id": key, **doc})
        except DuplicateKeyError:
            done = await names.replace_one({"_id": key, "account": before or account_id}, doc)
            if not done.matched_count:
                raise HTTPException(status_code=409, detail="username_taken")

    # ---------- Making an account ----------

    @router.post("/signup")
    async def sign_up(body: SignUp, request: Request):
        """Makes the account. Nobody is signed in yet: that needs the app, see /signin/setup."""
        if not signup_limiter.take(address_of(request)) or not all_signups_limiter.take("all"):
            raise HTTPException(status_code=429, detail="busy")
        email, account_id, until = body.email.lower(), str(uuid.uuid4()), now() + timedelta(days=UNUSED_DAYS)
        old = await get_db().accounts.find_one({"_id": email})
        if old and not unused(old):
            raise HTTPException(status_code=409, detail="exists")
        account = {
            "id": account_id, "first_name": body.first_name, "last_name": body.last_name, "username": body.username,
            "password": await hash_password(body.password), "totp": None, "last_step": 0, "recovery": [],
            "favorites": [], "created_at": now().isoformat(), "expires_at": until,
        }
        await take_username(body.username, account_id, before=old and old["id"], expires_at=until)
        try:
            # An account nobody ever signed in to holds nothing, so signing up again simply starts over
            if old:
                made = (await get_db().accounts.replace_one({"_id": email, "id": old["id"], "totp": None}, account)).matched_count
            else:
                made = await get_db().accounts.insert_one({"_id": email, **account})
        except DuplicateKeyError:
            made = None
        if not made:
            await get_db().account_usernames.delete_one({"_id": body.username.lower(), "account": account_id})
            raise HTTPException(status_code=409, detail="exists")
        if old:
            await get_db().account_usernames.delete_many({"account": old["id"]})
        return {"ok": True}

    # ---------- Signing in and out ----------

    @router.post("/signin")
    async def sign_in(body: SignIn, request: Request, response: Response):
        account = await find_login(body.login)
        key = account["_id"] if account else body.login.strip().lower()
        may_try(key, request)
        right = await password_ok(body.password, account["password"] if account else NO_PASSWORD)
        if not account or not right:
            wrong_password(key, request)
            raise HTTPException(status_code=403, detail="wrong_password")
        if unused(account):
            return await start_setup(account)
        if not body.code.strip():
            raise HTTPException(status_code=403, detail="code_needed")
        sign_in_limiter.check(key)
        if not await use_code(account, body.code):
            sign_in_limiter.fail(key)
            raise HTTPException(status_code=403, detail="wrong_code")
        sign_in_limiter.reset(key)
        await start_session(response, account)
        return {"account": public(await get_db().accounts.find_one({"_id": key}))}

    async def start_setup(account: dict) -> dict:
        """The first time someone signs in: link an app. Only a right code from it lets them in."""
        token, secret = secrets.token_urlsafe(32), pyotp.random_base32()
        await get_db().account_signups.insert_one({
            "_id": sha(token), "account": account["id"], "totp": secret, "tries": 0, "expires_at": now() + timedelta(minutes=SIGNUP_MINUTES),
        })
        return {"setup": token, "secret": secret, "app_link": app_link(account["_id"], secret)}

    @router.post("/signin/setup")
    async def finish_setup(body: SetUpCode, response: Response):
        key = {"_id": sha(body.setup)}
        waiting = await get_db().account_signups.find_one(key)
        if not waiting or past(waiting["expires_at"]) or waiting["tries"] >= 10:
            raise HTTPException(status_code=410, detail="expired")
        step = code_step(waiting["totp"], body.code)
        if step is None:
            await get_db().account_signups.update_one(key, {"$inc": {"tries": 1}})
            raise HTTPException(status_code=403, detail="wrong_code")
        codes = new_recovery_codes()
        # Only while there is no app yet, so an old setup can never replace the one in use
        done = await get_db().accounts.update_one({"id": waiting["account"], "totp": None}, {
            "$set": {"totp": waiting["totp"], "last_step": step, "recovery": [recovery_hash(c) for c in codes]},
            "$unset": {"expires_at": ""}})
        await get_db().account_signups.delete_many({"account": waiting["account"]})
        if not done.modified_count:
            raise HTTPException(status_code=410, detail="expired")
        await get_db().account_usernames.update_one({"account": waiting["account"]}, {"$unset": {"expires_at": ""}})
        account = await get_db().accounts.find_one({"id": waiting["account"]})
        await start_session(response, account)
        return {"account": public(account), "recovery_codes": codes}

    @router.post("/signout")
    async def sign_out(request: Request, response: Response):
        token = request.cookies.get(COOKIE)
        if token:
            await get_db().account_sessions.delete_one({"_id": sha(token)})
        clear_cookies(response)
        return {"ok": True}

    @router.post("/signout-others")
    async def sign_out_others(request: Request, account: dict = Depends(current)):
        await get_db().account_sessions.delete_many({"account": account["id"], "_id": {"$ne": sha(request.cookies[COOKIE])}})
        return {"ok": True}

    @router.post("/reset")
    async def reset_password(body: Reset, request: Request, response: Response):
        """Forgotten password: a recovery code and a code from the app together. We send no e-mail."""
        account = await find_login(body.login)
        email = account["_id"] if account else body.login.strip().lower()
        may_try(email, request)
        # The app comes first, so a recovery code is not lost to a typo in the other field
        known = account and recovery_hash(body.recovery_code) in account["recovery"]
        if not known or not await use_app_code(account, body.code) or not await use_recovery_code(account, body.recovery_code):
            wrong_password(email, request)
            raise HTTPException(status_code=403, detail="wrong_reset")
        sign_in_limiter.reset(email)
        await get_db().accounts.update_one({"_id": email}, {"$set": {"password": await hash_password(body.password)}})
        await get_db().account_sessions.delete_many({"account": account["id"]})
        await start_session(response, account)
        return {"account": public(await get_db().accounts.find_one({"_id": email}))}

    # ---------- The account itself ----------

    @router.get("/me")
    async def me(request: Request, response: Response):
        try:
            return {"account": public(await current(request))}
        except HTTPException:
            clear_cookies(response)
            return {"account": None}

    @router.put("/profile")
    async def change_profile(body: Person, account: dict = Depends(current)):
        await take_username(body.username, account["id"])
        await get_db().accounts.update_one({"_id": account["_id"]}, {"$set": body.model_dump(), "$unset": {"name": ""}})
        await get_db().account_usernames.delete_many({"account": account["id"], "_id": {"$ne": body.username.lower()}})
        return public(await get_db().accounts.find_one({"_id": account["_id"]}))

    @router.put("/password")
    async def change_password(body: NewPassword, request: Request, account: dict = Depends(current)):
        await prove(account, body, request)
        await get_db().accounts.update_one({"_id": account["_id"]}, {"$set": {"password": await hash_password(body.new_password)}})
        await sign_out_others(request, account)
        return {"ok": True}

    @router.post("/recovery-codes")
    async def renew_recovery_codes(body: Proof, request: Request, account: dict = Depends(current)):
        await prove(account, body, request)
        codes = new_recovery_codes()
        await get_db().accounts.update_one({"_id": account["_id"]}, {"$set": {"recovery": [recovery_hash(c) for c in codes]}})
        return {"recovery_codes": codes}

    @router.post("/app")
    async def new_app(body: Proof, request: Request, account: dict = Depends(current)):
        """Moves to another authenticator app. The old one keeps working until the new one gave a right code."""
        await prove(account, body, request)
        secret = pyotp.random_base32()
        await get_db().accounts.update_one({"_id": account["_id"]}, {"$set": {"new_totp": secret, "new_totp_until": now() + timedelta(minutes=SIGNUP_MINUTES)}})
        return {"secret": secret, "app_link": app_link(account["_id"], secret)}

    @router.post("/app/confirm")
    async def confirm_new_app(body: AppCode, request: Request, account: dict = Depends(current)):
        secret = account.get("new_totp")
        if not secret or past(account["new_totp_until"]):
            raise HTTPException(status_code=410, detail="expired")
        sign_in_limiter.check(account["_id"])
        step = code_step(secret, body.code)
        if step is None:
            sign_in_limiter.fail(account["_id"])
            raise HTTPException(status_code=403, detail="wrong_code")
        await get_db().accounts.update_one({"_id": account["_id"], "new_totp": secret}, {"$set": {"totp": secret, "last_step": step}, "$unset": {"new_totp": "", "new_totp_until": ""}})
        await sign_out_others(request, account)
        return {"ok": True}

    @router.post("/delete")
    async def delete_account(body: Proof, request: Request, response: Response, account: dict = Depends(current)):
        await prove(account, body, request)
        await get_db().account_results.delete_many({"account": account["id"]})
        await wishlists.delete_of_account(get_db(), account["id"])
        await get_db().account_sessions.delete_many({"account": account["id"]})
        await get_db().account_usernames.delete_many({"account": account["id"]})
        await get_db().accounts.delete_one({"_id": account["_id"]})
        clear_cookies(response)
        return {"ok": True}

    @router.get("/export")
    async def export(account: dict = Depends(current)):
        """Everything someone put in the account, except photos, which the pages show."""
        results = await get_db().account_results.find({"account": account["id"]}, {"account": 0}).sort("created_at", -1).to_list(MAX_RESULTS)
        activity = {key: account.get(key, empty) for key, empty in (("uses", {}), ("shares", {}), ("days", 0), ("last_day", None), ("badges", {}))}
        return {"account": public(account), "activity": activity, "results": [{"id": r.pop("_id"), **r} for r in results],
                "wishlists": await wishlists.export_of_account(get_db(), account["id"])}

    # ---------- Photo ----------

    @router.put("/photo")
    async def set_photo(request: Request, account: dict = Depends(current)):
        if not photo_limiter.take(account["id"]):
            raise HTTPException(status_code=429, detail="busy")
        data = b""
        async for part in request.stream():
            data += part
            if len(data) > MAX_PHOTO_BYTES:
                raise HTTPException(status_code=413, detail="too_large")
        try:
            photo = await asyncio.to_thread(make_photo, data)
        except Exception:  # Pillow raises many kinds of errors on a broken file
            raise HTTPException(status_code=422, detail="not_a_photo")
        version = secrets.token_hex(6)
        await get_db().accounts.update_one({"_id": account["_id"]}, {"$set": {"photo": photo, "photo_version": version}})
        return {"photo": version}

    @router.get("/photo")
    async def get_photo(account: dict = Depends(current)):
        if not account.get("photo"):
            raise HTTPException(status_code=404, detail="no_photo")
        return Response(bytes(account["photo"]), media_type="image/jpeg", headers={"Cache-Control": "private, no-cache", "X-Content-Type-Options": "nosniff"})

    @router.delete("/photo")
    async def delete_photo(account: dict = Depends(current)):
        await get_db().accounts.update_one({"_id": account["_id"]}, {"$unset": {"photo": "", "photo_version": ""}})
        return {"photo": None}

    # ---------- Favourite tools ----------

    @router.put("/favorites/{tool}")
    async def add_favorite(tool: str, account: dict = Depends(current)):
        if not re.fullmatch(TOOL_ID, tool) or len(account["favorites"]) >= 300:
            raise HTTPException(status_code=422, detail="tool")
        await get_db().accounts.update_one({"_id": account["_id"]}, {"$addToSet": {"favorites": tool}})
        return {"ok": True}

    @router.delete("/favorites/{tool}")
    async def remove_favorite(tool: str, account: dict = Depends(current)):
        await get_db().accounts.update_one({"_id": account["_id"]}, {"$pull": {"favorites": tool}})
        return {"ok": True}

    # ---------- Badges ----------

    @router.post("/activity")
    async def add_activity(body: Activity, account: dict = Depends(current)):
        """Someone who is signed in used or shared a tool. Says only which tool, never what was done with it."""
        counted = await badges.add(get_db(), account, body.tool, body.what)
        return await badges.news(get_db(), account["_id"]) if counted else {"new_badges": []}

    @router.get("/badges")
    async def list_badges(account: dict = Depends(current)):
        # Results saved before there were badges count too
        await badges.award(get_db(), account["_id"])
        return await badges.overview(get_db(), await get_db().accounts.find_one({"_id": account["_id"]}))

    # ---------- Saved results ----------

    @router.get("/results")
    async def list_results(account: dict = Depends(current)):
        found = await get_db().account_results.find({"account": account["id"]}, {"blocks": 0, "controls": 0}).sort("created_at", -1).to_list(MAX_RESULTS)
        return {"results": [result_out(r) for r in found]}

    @router.post("/results")
    async def save_result(body: NewResult, account: dict = Depends(current)):
        if await get_db().account_results.count_documents({"account": account["id"]}) >= MAX_RESULTS:
            raise HTTPException(status_code=409, detail="full")
        size = len(json.dumps(body.model_dump(), ensure_ascii=False).encode("utf-8", "replace"))
        sizes = await get_db().account_results.find({"account": account["id"]}, {"size": 1}).to_list(MAX_RESULTS)
        if sum(r.get("size", 0) for r in sizes) + size > MAX_ALL_RESULTS_BYTES:
            raise HTTPException(status_code=409, detail="full")
        doc = {"_id": str(uuid.uuid4()), "account": account["id"], "size": size, "created_at": now().isoformat(), "preview": preview_of(body.blocks), **body.model_dump()}
        await get_db().account_results.insert_one(doc)
        return {**result_out(doc), **await badges.news(get_db(), account["_id"])}

    @router.get("/results/{result}")
    async def get_result(result: str, account: dict = Depends(current)):
        doc = await get_db().account_results.find_one({"_id": result, "account": account["id"]})
        if not doc:
            raise HTTPException(status_code=404, detail="not_found")
        return {**result_out(doc), "blocks": doc["blocks"], "controls": doc["controls"]}

    @router.put("/results/{result}")
    async def rename_result(result: str, body: Title, account: dict = Depends(current)):
        done = await get_db().account_results.update_one({"_id": result, "account": account["id"]}, {"$set": {"title": body.title}})
        if not done.matched_count:
            raise HTTPException(status_code=404, detail="not_found")
        return {"title": body.title}

    @router.delete("/results/{result}")
    async def delete_result(result: str, account: dict = Depends(current)):
        done = await get_db().account_results.delete_one({"_id": result, "account": account["id"]})
        if not done.deleted_count:
            raise HTTPException(status_code=404, detail="not_found")
        return {"ok": True}

    return router
