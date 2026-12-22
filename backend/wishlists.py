"""Wishlists: someone makes a list of gifts with photos, shops and a top 3, and shares it with a link.

Family and friends open the link and mark what they will give, so nobody buys the same gift. Whoever made the
list is never told what is taken, so it stays a surprise.

No account is needed. The browser that makes a list gets a key for it (kept here as a hash). Someone who is
signed in on 127.be also has the list in the account, and can change it there without the key.

Collections
  wishlists         _id = the part of the link that says which list it is
  wishlist_photos   photos of the gifts, drawn again from the pixels
A list and its photos are removed a year after the owner last opened it, or two years when it is in an account.
"""
import asyncio
import hmac
import io
import logging
import secrets
from datetime import datetime, timedelta, timezone
from typing import List, Optional
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from PIL import Image
from pydantic import BaseModel, Field, field_validator

import accounts
from domain_info import Limiter
from limits import address_of

logger = logging.getLogger(__name__)

KEEP_YEARS = 1
KEEP_YEARS_ACCOUNT = 2
MAX_ITEMS = 100
MAX_LISTS = 50  # per account
PHOTO_SIDE = 800
KEY_HEADER = "x-list-key"

# X-Forwarded-For can be set by the client, so the limits for everyone together matter as well
new_list_limiter = Limiter(20, 3600)
all_new_lists_limiter = Limiter(500, 3600)
photo_limiter = Limiter(150, 3600)
all_photos_limiter = Limiter(1500, 3600)
claim_limiter = Limiter(60, 3600)


def now() -> datetime:
    return datetime.now(timezone.utc)


def keep_years(account_id: Optional[str]) -> int:
    return KEEP_YEARS_ACCOUNT if account_id else KEEP_YEARS


def keep_until(account_id: Optional[str]) -> datetime:
    return now() + timedelta(days=365 * keep_years(account_id))


def in_utc(moment: datetime) -> datetime:
    """MongoDB gives back moments in UTC without saying so."""
    return moment if moment.tzinfo else moment.replace(tzinfo=timezone.utc)


def make_photo(data: bytes) -> bytes:
    image = accounts.open_photo(data)
    image.thumbnail((PHOTO_SIDE, PHOTO_SIDE), Image.Resampling.LANCZOS)
    out = io.BytesIO()
    image.save(out, "JPEG", quality=82)
    return out.getvalue()


class Strict(BaseModel):
    model_config = {"extra": "forbid", "str_strip_whitespace": True}


class Info(Strict):
    title: str = Field(min_length=1, max_length=80)
    note: str = Field(default="", max_length=500)


class Gift(Strict):
    name: str = Field(min_length=1, max_length=120)
    link: str = Field(default="", max_length=2000)
    price: str = Field(default="", max_length=30)
    note: str = Field(default="", max_length=300)

    @field_validator("link")
    @classmethod
    def only_websites(cls, link: str) -> str:
        """The link is shown to others, so nothing but a web address."""
        if link:
            address = urlparse(link)
            if address.scheme not in ("http", "https") or not address.hostname:
                raise ValueError("link")
        return link


class Top(Strict):
    top: List[str] = Field(max_length=3)


class Claim(Strict):
    name: str = Field(default="", max_length=60)


class Unclaim(Strict):
    token: str = Field(max_length=100)


def gift_out(item: dict) -> dict:
    return {k: item[k] for k in ("id", "name", "link", "price", "note", "photo")}


def list_out(doc: dict, mine: bool, account: Optional[dict] = None) -> dict:
    items = []
    for item in doc["items"]:
        if mine:
            # Says nothing about what is taken: that is the surprise
            if not item["removed"]:
                items.append(gift_out(item))
        elif not item["removed"] or item["claim"]:
            taken = item["claim"] and {"by": item["claim"]["name"]}
            items.append({**gift_out(item), "taken": taken, "removed": item["removed"]})
    out = {"id": doc["_id"], "title": doc["title"], "note": doc["note"], "top": doc["top"], "items": items, "mine": mine}
    if mine:
        out["in_account"] = bool(account and doc["account"] == account["id"])
        # How long the link works, for the countdown where someone shares it
        out["expires_at"] = in_utc(doc["expires_at"]).isoformat()
        out["keep_years"] = keep_years(doc["account"])
    return out


async def make_indexes(db):
    """Lets MongoDB remove old lists by itself."""
    try:
        await db.wishlists.create_index("expires_at", expireAfterSeconds=0)
        await db.wishlists.create_index("account")
        await db.wishlist_photos.create_index("expires_at", expireAfterSeconds=0)
        await db.wishlist_photos.create_index("list")
    except Exception:
        logger.exception("Could not make the indexes for wishlists")


async def keep_account_lists_longer(db):
    """Lists put in an account before 22 December 2026 were kept for one year. Gives each its second year, once."""
    try:
        async for doc in db.wishlists.find({"account": {"$ne": None}, "longer": {"$exists": False}}, {"expires_at": 1}):
            until = doc["expires_at"] + timedelta(days=365 * (KEEP_YEARS_ACCOUNT - KEEP_YEARS))
            await db.wishlist_photos.update_many({"list": doc["_id"]}, {"$set": {"expires_at": until}})
            # Only when nobody opened the list in the meantime: then it already has its two years
            await db.wishlists.update_one({"_id": doc["_id"], "longer": {"$exists": False}}, {"$set": {"expires_at": until, "longer": True}})
    except Exception:
        logger.exception("Could not keep the wishlists in accounts longer")


async def delete_of_account(db, account_id: str):
    ids = [d["_id"] async for d in db.wishlists.find({"account": account_id}, {"_id": 1})]
    await db.wishlist_photos.delete_many({"list": {"$in": ids}})
    await db.wishlists.delete_many({"account": account_id})


async def export_of_account(db, account_id: str) -> List[dict]:
    return [list_out(d, True) async for d in db.wishlists.find({"account": account_id})]


def make_router(get_db, accounts_enabled: bool) -> APIRouter:
    def private(response: Response):
        response.headers["Cache-Control"] = "no-store"

    router = APIRouter(prefix="/api/wishlists", dependencies=[Depends(private)])

    async def visitor(request: Request) -> Optional[dict]:
        return await accounts.signed_in_account(get_db(), request) if accounts_enabled else None

    async def find(list_id: str) -> dict:
        doc = await get_db().wishlists.find_one({"_id": list_id})
        if not doc:
            raise HTTPException(status_code=404, detail="not_found")
        return doc

    def has_key(doc: dict, request: Request) -> bool:
        return hmac.compare_digest(accounts.sha(request.headers.get(KEY_HEADER, "")), doc["key"])

    def is_owner(doc: dict, request: Request, account: Optional[dict]) -> bool:
        return has_key(doc, request) or bool(account and doc["account"] == account["id"])

    async def owned(list_id: str, request: Request, account: Optional[dict] = Depends(visitor)) -> dict:
        doc = await find(list_id)
        if not is_owner(doc, request, account):
            raise HTTPException(status_code=403, detail="not_yours")
        return doc

    async def fresh(list_id: str, account: Optional[dict]) -> dict:
        return list_out(await find(list_id), True, account)

    async def keep(list_id: str, account_id: Optional[str]) -> datetime:
        """Starts the time that a list and its photos are kept again."""
        until = keep_until(account_id)
        await get_db().wishlist_photos.update_many({"list": list_id}, {"$set": {"expires_at": until}})
        await get_db().wishlists.update_one({"_id": list_id}, {"$set": {"expires_at": until, **({"longer": True} if account_id else {})}})
        return until

    async def forget_photo(photo: Optional[str]):
        if photo:
            await get_db().wishlist_photos.delete_one({"_id": photo})

    def item_of(doc: dict, item_id: str) -> dict:
        item = next((i for i in doc["items"] if i["id"] == item_id and not i["removed"]), None)
        if not item:
            raise HTTPException(status_code=404, detail="not_found")
        return item

    # ---------- Lists ----------

    @router.post("")
    async def make_list(body: Info, request: Request, account: Optional[dict] = Depends(visitor)):
        if not new_list_limiter.take(address_of(request)) or not all_new_lists_limiter.take("all"):
            raise HTTPException(status_code=429, detail="busy")
        if account and await get_db().wishlists.count_documents({"account": account["id"]}) >= MAX_LISTS:
            raise HTTPException(status_code=409, detail="full")
        key = secrets.token_urlsafe(24)
        owner = account["id"] if account else None
        doc = {
            "_id": secrets.token_urlsafe(12), "key": accounts.sha(key), "account": owner,
            **body.model_dump(), "top": [], "items": [], "created_at": now(), "expires_at": keep_until(owner),
            **({"longer": True} if owner else {}),
        }
        await get_db().wishlists.insert_one(doc)
        return {"key": key, "list": list_out(doc, True, account)}

    @router.get("")
    async def my_lists(account: Optional[dict] = Depends(visitor)):
        """The lists in the account of whoever is signed in."""
        if not account:
            return {"lists": []}
        found = await get_db().wishlists.find({"account": account["id"]}).sort("created_at", -1).to_list(MAX_LISTS)
        return {"lists": [{"id": d["_id"], "title": d["title"], "gifts": sum(not i["removed"] for i in d["items"])} for d in found]}

    @router.get("/{list_id}")
    async def get_list(list_id: str, request: Request, account: Optional[dict] = Depends(visitor)):
        doc = await find(list_id)
        mine = is_owner(doc, request, account)
        if mine:
            doc["expires_at"] = await keep(list_id, doc["account"])
        return list_out(doc, mine, account)

    @router.put("/{list_id}")
    async def change_list(body: Info, doc: dict = Depends(owned), account: Optional[dict] = Depends(visitor)):
        await get_db().wishlists.update_one({"_id": doc["_id"]}, {"$set": body.model_dump()})
        return await fresh(doc["_id"], account)

    @router.delete("/{list_id}")
    async def delete_list(doc: dict = Depends(owned)):
        await get_db().wishlist_photos.delete_many({"list": doc["_id"]})
        await get_db().wishlists.delete_one({"_id": doc["_id"]})
        return {"ok": True}

    @router.post("/{list_id}/account")
    async def put_in_account(request: Request, doc: dict = Depends(owned), account: Optional[dict] = Depends(visitor)):
        """A list that was made before signing in. Only with its key, and never away from someone else's account."""
        if not account:
            raise HTTPException(status_code=401, detail="signed_out")
        if not has_key(doc, request) or doc["account"] not in (None, account["id"]):
            raise HTTPException(status_code=403, detail="not_yours")
        if await get_db().wishlists.count_documents({"account": account["id"]}) >= MAX_LISTS:
            raise HTTPException(status_code=409, detail="full")
        await get_db().wishlists.update_one({"_id": doc["_id"], "account": None}, {"$set": {"account": account["id"]}})
        await keep(doc["_id"], account["id"])
        return await fresh(doc["_id"], account)

    @router.put("/{list_id}/top")
    async def set_top(body: Top, doc: dict = Depends(owned), account: Optional[dict] = Depends(visitor)):
        """What someone wants most, first wish first."""
        for item_id in body.top:
            item_of(doc, item_id)
        if len(set(body.top)) != len(body.top):
            raise HTTPException(status_code=422, detail="twice")
        await get_db().wishlists.update_one({"_id": doc["_id"]}, {"$set": {"top": body.top}})
        return await fresh(doc["_id"], account)

    # ---------- Gifts ----------

    @router.post("/{list_id}/items")
    async def add_gift(body: Gift, doc: dict = Depends(owned), account: Optional[dict] = Depends(visitor)):
        item = {"id": secrets.token_hex(6), **body.model_dump(), "photo": None, "claim": None, "removed": False}
        done = await get_db().wishlists.update_one({"_id": doc["_id"], f"items.{MAX_ITEMS - 1}": {"$exists": False}}, {"$push": {"items": item}})
        if not done.modified_count:
            raise HTTPException(status_code=409, detail="full")
        return {"item": item["id"], "list": await fresh(doc["_id"], account)}

    @router.put("/{list_id}/items/{item_id}")
    async def change_gift(item_id: str, body: Gift, doc: dict = Depends(owned), account: Optional[dict] = Depends(visitor)):
        item_of(doc, item_id)
        await get_db().wishlists.update_one({"_id": doc["_id"], "items.id": item_id}, {"$set": {f"items.$.{k}": v for k, v in body.model_dump().items()}})
        return await fresh(doc["_id"], account)

    @router.delete("/{list_id}/items/{item_id}")
    async def delete_gift(item_id: str, doc: dict = Depends(owned), account: Optional[dict] = Depends(visitor)):
        """A gift someone already chose stays visible to the others, marked as removed. The owner is not told."""
        item = item_of(doc, item_id)
        lists = get_db().wishlists
        gone = await lists.update_one({"_id": doc["_id"], "items": {"$elemMatch": {"id": item_id, "claim": None}}}, {"$pull": {"items": {"id": item_id}}})
        if gone.modified_count:
            await forget_photo(item["photo"])
        else:
            await lists.update_one({"_id": doc["_id"], "items.id": item_id}, {"$set": {"items.$.removed": True}})
        await lists.update_one({"_id": doc["_id"]}, {"$pull": {"top": item_id}})
        return await fresh(doc["_id"], account)

    # ---------- Photos ----------

    @router.put("/{list_id}/items/{item_id}/photo")
    async def set_photo(item_id: str, request: Request, doc: dict = Depends(owned), account: Optional[dict] = Depends(visitor)):
        old = item_of(doc, item_id)["photo"]
        if not photo_limiter.take(address_of(request)) or not all_photos_limiter.take("all"):
            raise HTTPException(status_code=429, detail="busy")
        data = b""
        async for part in request.stream():
            data += part
            if len(data) > accounts.MAX_PHOTO_BYTES:
                raise HTTPException(status_code=413, detail="too_large")
        try:
            photo = await asyncio.to_thread(make_photo, data)
        except Exception:  # Pillow raises many kinds of errors on a broken file
            raise HTTPException(status_code=422, detail="not_a_photo")
        photo_id = secrets.token_urlsafe(12)
        await get_db().wishlist_photos.insert_one({"_id": photo_id, "list": doc["_id"], "data": photo, "expires_at": keep_until(doc["account"])})
        await get_db().wishlists.update_one({"_id": doc["_id"], "items.id": item_id}, {"$set": {"items.$.photo": photo_id}})
        await forget_photo(old)
        return await fresh(doc["_id"], account)

    @router.delete("/{list_id}/items/{item_id}/photo")
    async def delete_photo(item_id: str, doc: dict = Depends(owned), account: Optional[dict] = Depends(visitor)):
        old = item_of(doc, item_id)["photo"]
        await get_db().wishlists.update_one({"_id": doc["_id"], "items.id": item_id}, {"$set": {"items.$.photo": None}})
        await forget_photo(old)
        return await fresh(doc["_id"], account)

    @router.get("/{list_id}/photos/{photo_id}")
    async def get_photo(list_id: str, photo_id: str):
        photo = await get_db().wishlist_photos.find_one({"_id": photo_id, "list": list_id})
        if not photo:
            raise HTTPException(status_code=404, detail="not_found")
        return Response(bytes(photo["data"]), media_type="image/jpeg", headers={
            "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex",
        })

    # ---------- What family and friends will give ----------

    @router.post("/{list_id}/items/{item_id}/claim")
    async def claim(list_id: str, item_id: str, body: Claim, request: Request, account: Optional[dict] = Depends(visitor)):
        if not claim_limiter.take(address_of(request)):
            raise HTTPException(status_code=429, detail="busy")
        doc = await find(list_id)
        if is_owner(doc, request, account):
            raise HTTPException(status_code=403, detail="own_list")
        item_of(doc, item_id)
        token = secrets.token_urlsafe(16)
        # In one step, so two people can never both get the same gift
        done = await get_db().wishlists.update_one(
            {"_id": list_id, "items": {"$elemMatch": {"id": item_id, "claim": None, "removed": False}}},
            {"$set": {"items.$.claim": {"name": body.name, "token": accounts.sha(token)}}},
        )
        if not done.modified_count:
            raise HTTPException(status_code=409, detail="taken")
        return {"token": token, "list": list_out(await find(list_id), False)}

    @router.post("/{list_id}/items/{item_id}/unclaim")
    async def unclaim(list_id: str, item_id: str, body: Unclaim):
        done = await get_db().wishlists.update_one(
            {"_id": list_id, "items": {"$elemMatch": {"id": item_id, "claim.token": accounts.sha(body.token)}}},
            {"$set": {"items.$.claim": None}},
        )
        if not done.modified_count:
            raise HTTPException(status_code=403, detail="not_yours")
        # The owner had already taken it off the list, so now it can really go
        item = next(i for i in (await find(list_id))["items"] if i["id"] == item_id)
        if item["removed"]:
            await get_db().wishlists.update_one({"_id": list_id}, {"$pull": {"items": {"id": item_id, "claim": None}}})
            await forget_photo(item["photo"])
        return list_out(await find(list_id), False)

    return router
