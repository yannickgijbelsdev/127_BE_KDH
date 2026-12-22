"""Badges for accounts of 127.be: earned by using, sharing and saving tools. They only show, they are worth no money.

The account keeps
  uses, shares   how often per tool
  days, last_day on how many days a tool was used, and the last of those days
  badges         {"fan-1": when it was earned}; an earned badge stays, also when results are deleted later
"""
from datetime import datetime, timezone

from domain_info import Limiter

# What is counted, and how much of it gives bronze, silver and gold. Names are in frontend/src/account/Badges.jsx.
GOALS = {
    "uses": (10, 100, 500),    # all tools together
    "fan": (10, 50, 200),      # one and the same tool
    "tools": (5, 20, 50),      # different tools
    "shares": (1, 10, 50),
    "days": (3, 14, 60),
    "saved": (1, 10, 50),      # saved results
}
# How many earned badges make someone newbie, beginner, skilled, expert and master. Names are in frontend/src/account/Level.jsx.
# Earned badges stay, so nobody drops a level.
LEVELS = (0, 1, 4, 8, 13)
MAX_TOOLS = 300

# Clicking on and on in the same tool is one use. Sharing a tool counts once a day.
use_limiter = Limiter(1, 10 * 60)
share_limiter = Limiter(1, 24 * 3600)
all_limiter = Limiter(120, 3600)  # everything one account does together


def today() -> str:
    return datetime.now(timezone.utc).date().isoformat()


def level(account: dict) -> dict:
    """Shown with the profile photo. next: how many badges the next level takes, None at the top."""
    have = len(account.get("badges", {}))
    at = sum(have >= goal for goal in LEVELS) - 1
    return {"level": at, "badges": have, "next": LEVELS[at + 1] if at + 1 < len(LEVELS) else None}


async def add(db, account: dict, tool: str, what: str) -> bool:
    """Counts one use or share. False when it does not count (again)."""
    field = "uses" if what == "used" else "shares"
    counts = account.get(field, {})
    if tool not in counts and len(counts) >= MAX_TOOLS:
        return False
    limiter = use_limiter if what == "used" else share_limiter
    if not all_limiter.take(account["id"]) or not limiter.take(f"{account['id']} {tool}"):
        return False
    key = {"_id": account["_id"]}
    await db.accounts.update_one(key, {"$inc": {f"{field}.{tool}": 1}})
    if what == "used":
        await db.accounts.update_one({**key, "last_day": {"$ne": today()}}, {"$set": {"last_day": today()}, "$inc": {"days": 1}})
    return True


async def measure(db, account: dict) -> dict:
    uses = account.get("uses", {})
    return {
        "uses": sum(uses.values()),
        "fan": max(uses.values(), default=0),
        "tools": len(uses),
        "shares": sum(account.get("shares", {}).values()),
        "days": account.get("days", 0),
        "saved": await db.account_results.count_documents({"account": account["id"]}),
    }


async def award(db, email: str) -> list:
    """Gives the badges that are earned by now, and tells which are new."""
    account = await db.accounts.find_one({"_id": email})
    if not account:
        return []
    values, new = await measure(db, account), []
    for kind, goals in GOALS.items():
        for level, goal in enumerate(goals, 1):
            badge = f"{kind}-{level}"
            if values[kind] < goal or badge in account.get("badges", {}):
                continue
            # Only the first of two requests at the same moment gives the badge
            done = await db.accounts.update_one(
                {"_id": email, f"badges.{badge}": {"$exists": False}},
                {"$set": {f"badges.{badge}": datetime.now(timezone.utc).isoformat()}})
            if done.modified_count:
                new.append(badge)
    return new


async def news(db, email: str) -> dict:
    """What a page needs to know after something was counted: new badges, and the level they lead to."""
    new = await award(db, email)
    return {"new_badges": new, "level": level(await db.accounts.find_one({"_id": email}) or {})}


async def overview(db, account: dict) -> dict:
    values, earned = await measure(db, account), account.get("badges", {})
    uses, shares = account.get("uses", {}), account.get("shares", {})
    most = sorted(uses, key=lambda tool: (-uses[tool], tool))[:5]
    return {
        "level": level(account),
        "levels": LEVELS,
        "badges": [{"kind": kind, "value": values[kind], "goals": goals, "earned": [earned.get(f"{kind}-{n}") for n in (1, 2, 3)]}
                   for kind, goals in GOALS.items()],
        "most_used": [{"tool": tool, "uses": uses[tool], "shares": shares.get(tool, 0)} for tool in most],
    }
