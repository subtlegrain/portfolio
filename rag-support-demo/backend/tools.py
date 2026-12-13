"""Deterministic hotel tools backed by a small JSON store (data/hotel_state.json).

No LLM is involved here: prices are computed with Decimal arithmetic from the rate table,
so a quote is reproducible to the rupee/cent.
"""

import json
import os
import re
import shutil
import threading
from datetime import date, datetime, timedelta, timezone
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

import config

DATA_DIR = config.BASE_DIR / "data"
SEED_PATH = DATA_DIR / "hotel_seed.json"
STATE_PATH = Path(os.getenv("HOTEL_STATE_PATH") or DATA_DIR / "hotel_state.json")
MAX_TICKETS = 500

_lock = threading.Lock()


class ToolError(ValueError):
    """Invalid tool input (shown to the guest, not a server error)."""


def load_state() -> dict:
    with _lock:
        if not STATE_PATH.exists():
            STATE_PATH.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(SEED_PATH, STATE_PATH)
        return json.loads(STATE_PATH.read_text())


def _save_state(state: dict) -> None:
    tmp = STATE_PATH.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, indent=2, ensure_ascii=False))
    tmp.replace(STATE_PATH)  # atomic on POSIX


def room_types() -> dict[str, dict]:
    return load_state()["rooms"]


# --------------------------------------------------------------------------- pricing helpers


def season_for(day: date, seasons: list[dict]) -> str:
    md = day.strftime("%m-%d")
    for s in seasons:
        for start, end in s["ranges"]:
            inside = start <= md <= end if start <= end else (md >= start or md <= end)
            if inside:
                return s["name"]
    raise ToolError(f"No season defined for {day.isoformat()}")


def _npr(x: Decimal) -> Decimal:
    return x.quantize(Decimal("1"), rounding=ROUND_HALF_UP)


def _usd(x: Decimal) -> Decimal:
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _money(npr: Decimal, usd: Decimal) -> dict:
    return {"npr": int(_npr(npr)), "usd": float(_usd(usd))}


# --------------------------------------------------------------------------- tool 1: quote


def check_availability_and_quote(
    room_type: str, nights: int, pets: int = 0, check_in: str | None = None
) -> dict:
    """Check availability and return an exact NPR/USD quote for a stay.

    Charges: nightly seasonal room rate (15% off for 5+ nights), pet fee per night,
    then 10% service charge on the subtotal and 13% VAT on (subtotal + service charge),
    the usual way Nepali hotels compound them.
    """
    state = load_state()
    rooms = state["rooms"]
    if room_type not in rooms:
        raise ToolError(f"Unknown room type '{room_type}'. Options: {', '.join(rooms)}.")
    nights = int(nights)
    pets = int(pets or 0)
    if not 1 <= nights <= state["max_nights"]:
        raise ToolError(f"Stays must be between 1 and {state['max_nights']} nights.")
    if pets < 0:
        raise ToolError("Number of pets can't be negative.")

    start = date.fromisoformat(check_in) if check_in else date.today() + timedelta(days=1)
    room = rooms[room_type]
    result: dict = {
        "room_type": room_type,
        "room_label": room["label"],
        "check_in": start.isoformat(),
        "check_out": (start + timedelta(days=nights)).isoformat(),
        "nights": nights,
        "pets": pets,
        "currency_note": "NPR for Nepali citizens, USD for foreign guests",
    }

    # Policy rules (from policies_and_cancellation.pdf, page 2).
    if pets > state["max_pets"]:
        return {**result, "ok": False, "reason": f"Maximum {state['max_pets']} pet per room."}
    if pets and not room["pets_allowed"]:
        allowed = [r["label"] for r in rooms.values() if r["pets_allowed"]]
        return {**result, "ok": False, "reason": f"Pets are allowed in {', '.join(allowed)}s only."}

    # Availability against the booking ledger.
    booked = state.get("booked", {}).get(room_type, {})
    full = [
        d.isoformat()
        for d in (start + timedelta(days=i) for i in range(nights))
        if booked.get(d.isoformat(), 0) >= room["inventory"]
    ]
    if full:
        return {**result, "ok": False, "available": False, "reason": f"Sold out on {', '.join(full)}."}

    # Price per night (a stay can cross a season boundary).
    room_npr = room_usd = Decimal(0)
    seasons_used: dict[str, dict] = {}
    for i in range(nights):
        season = season_for(start + timedelta(days=i), state["seasons"])
        npr, usd = state["rates"][season][room_type]
        room_npr += npr
        room_usd += usd
        seasons_used.setdefault(season, {"nights": 0, "rate": {"npr": npr, "usd": usd}})["nights"] += 1

    ls = state["long_stay"]
    discount_pct = ls["discount_pct"] if nights >= ls["min_nights"] else 0
    disc_npr = room_npr * discount_pct / 100
    disc_usd = room_usd * discount_pct / 100

    pet_npr = Decimal(state["pet_fee_per_night"][0] * nights * pets)
    pet_usd = Decimal(state["pet_fee_per_night"][1] * nights * pets)

    sub_npr = room_npr - disc_npr + pet_npr
    sub_usd = room_usd - disc_usd + pet_usd
    sc_npr = sub_npr * state["service_charge_pct"] / 100
    sc_usd = sub_usd * state["service_charge_pct"] / 100
    vat_npr = (sub_npr + sc_npr) * state["vat_pct"] / 100
    vat_usd = (sub_usd + sc_usd) * state["vat_pct"] / 100

    return {
        **result,
        "ok": True,
        "available": True,
        "seasons": seasons_used,
        "breakdown": {
            "room": _money(room_npr, room_usd),
            "long_stay_discount": _money(-disc_npr, -disc_usd) if discount_pct else None,
            "pet_fee": _money(pet_npr, pet_usd) if pets else None,
            "subtotal": _money(sub_npr, sub_usd),
            "service_charge": _money(sc_npr, sc_usd),
            "vat": _money(vat_npr, vat_usd),
        },
        "discount_pct": discount_pct,
        "service_charge_pct": state["service_charge_pct"],
        "vat_pct": state["vat_pct"],
        "total": _money(sub_npr + sc_npr + vat_npr, sub_usd + sc_usd + vat_usd),
    }


# --------------------------------------------------------------------------- tool 2: ticket

_EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_PHONE = re.compile(r"^\+?[\d\s().-]{7,20}$")


def create_front_desk_ticket(guest_name: str, contact: str, summary: str) -> dict:
    """Persist a front-desk ticket and return its ID (e.g. HC-1042)."""
    guest_name = " ".join((guest_name or "").split())[:80]
    contact = (contact or "").strip()[:120]
    summary = " ".join((summary or "").split())[:500]
    if not guest_name:
        raise ToolError("Please add your name.")
    if not (_EMAIL.match(contact) or _PHONE.match(contact)):
        raise ToolError("Please add a valid email address or phone number.")
    if not summary:
        raise ToolError("Please describe what you need.")

    load_state()  # ensure the file exists
    with _lock:
        state = json.loads(STATE_PATH.read_text())
        ticket_id = f"HC-{state['next_ticket_number']}"
        ticket = {
            "id": ticket_id,
            "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "guest_name": guest_name,
            "contact": contact,
            "summary": summary,
            "status": "open",
        }
        state["next_ticket_number"] += 1
        state["tickets"] = (state.get("tickets", []) + [ticket])[-MAX_TICKETS:]
        _save_state(state)
    return {"ticket_id": ticket_id, "status": "open", "created_at": ticket["created_at"]}
