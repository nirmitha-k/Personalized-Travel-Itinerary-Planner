from fastapi import APIRouter, Depends, HTTPException

from .. import ai
from ..auth import current_user
from ..db import get_db, log_history
from ..schemas import DayPlan, RegenerateIn, TripIn, TripUpdate

router = APIRouter(tags=["trips"])


def own_trip(user: dict, trip_id: str) -> dict:
    res = get_db().table("trips").select("*").eq("id", trip_id).eq("user_id", user["id"]).limit(1).execute()
    if not res.data:
        raise HTTPException(404, "Trip not found")
    return res.data[0]


def own_itinerary(user: dict, itin_id: str) -> tuple[dict, dict]:
    res = get_db().table("itineraries").select("*").eq("id", itin_id).limit(1).execute()
    if not res.data:
        raise HTTPException(404, "Itinerary not found")
    return res.data[0], own_trip(user, res.data[0]["trip_id"])


def latest_itinerary(trip_id: str) -> dict | None:
    res = get_db().table("itineraries").select("*").eq("trip_id", trip_id).order("created_at", desc=True).limit(1).execute()
    return res.data[0] if res.data else None


@router.get("/trips")
def list_trips(archived: bool = False, user: dict = Depends(current_user)):
    q = get_db().table("trips").select("*").eq("user_id", user["id"]).eq("is_archived", archived)
    return q.order("created_at", desc=True).execute().data


@router.post("/trips", status_code=201)
def create_trip(body: TripIn, user: dict = Depends(current_user)):
    row = {"user_id": user["id"], **body.model_dump(mode="json")}
    ok, name = ai.check_destination(row["destination"])
    if not ok:
        raise HTTPException(422, f"We couldn't find a destination called “{row['destination']}”. Check the spelling or try a nearby city.")
    row["destination"] = name
    trip = get_db().table("trips").insert(row).execute().data[0]
    log_history(user["id"], "CREATE_TRIP", "trip", trip["id"], {"destination": trip["destination"]})
    return trip


@router.get("/trips/{trip_id}")
def get_trip(trip_id: str, user: dict = Depends(current_user)):
    return own_trip(user, trip_id)


@router.patch("/trips/{trip_id}")
def update_trip(trip_id: str, body: TripUpdate, user: dict = Depends(current_user)):
    own_trip(user, trip_id)
    patch = body.model_dump(mode="json", exclude_none=True)
    if not patch:
        raise HTTPException(400, "Nothing to update")
    trip = get_db().table("trips").update(patch).eq("id", trip_id).execute().data[0]
    log_history(user["id"], "UPDATE_TRIP", "trip", trip_id, {"fields": list(patch)})
    return trip


@router.delete("/trips/{trip_id}", status_code=204)
def delete_trip(trip_id: str, user: dict = Depends(current_user)):
    trip = own_trip(user, trip_id)
    get_db().table("trips").delete().eq("id", trip_id).execute()
    log_history(user["id"], "DELETE_TRIP", "trip", None, {"destination": trip["destination"]})


@router.get("/trips/{trip_id}/itinerary")
def get_itinerary(trip_id: str, user: dict = Depends(current_user)):
    own_trip(user, trip_id)
    return latest_itinerary(trip_id)  # null when not generated yet


@router.post("/trips/{trip_id}/generate")
def generate(trip_id: str, user: dict = Depends(current_user)):
    trip = own_trip(user, trip_id)
    days, note = ai.generate_days(trip)
    group = trip["preferences"].get("group_size", 1)
    db = get_db()
    db.table("itineraries").delete().eq("trip_id", trip_id).execute()
    row = db.table("itineraries").insert({
        "trip_id": trip_id, "destination": trip["destination"], "duration_days": len(days),
        "total_estimated_cost": ai.total_cost(days, group), "itinerary_days": days, "notes": note,
    }).execute().data[0]
    log_history(user["id"], "GENERATE_ITINERARY", "itinerary", row["id"], {"trip_id": trip_id, "destination": trip["destination"]})
    return row


@router.post("/trips/{trip_id}/days/{day}/regenerate")
def regenerate_day(trip_id: str, day: int, body: RegenerateIn, user: dict = Depends(current_user)):
    trip = own_trip(user, trip_id)
    itin = latest_itinerary(trip_id)
    if not itin:
        raise HTTPException(409, "Generate an itinerary first")
    days = itin["itinerary_days"]
    idx = next((i for i, d in enumerate(days) if d["day"] == day), None)
    if idx is None:
        raise HTTPException(404, "Day not found")
    avoid = [d[k]["name"] for i, d in enumerate(days) for k in ("morning", "afternoon", "evening")]
    days[idx] = ai.regenerate_day(trip, days[idx], avoid, body.instruction)
    return _save_days(user, itin, trip, days, "REGENERATE_DAY", {"day": day})


@router.put("/itineraries/{itin_id}/days/{day}")
def edit_day(itin_id: str, day: int, body: DayPlan, user: dict = Depends(current_user)):
    itin, trip = own_itinerary(user, itin_id)
    days = itin["itinerary_days"]
    idx = next((i for i, d in enumerate(days) if d["day"] == day), None)
    if idx is None:
        raise HTTPException(404, "Day not found")
    days[idx] = {**body.model_dump(), "day": day, "date": days[idx]["date"]}
    return _save_days(user, itin, trip, days, "EDIT_DAY", {"day": day})


def _save_days(user: dict, itin: dict, trip: dict, days: list[dict], action: str, details: dict) -> dict:
    total = ai.total_cost(days, trip["preferences"].get("group_size", 1))
    row = get_db().table("itineraries").update({"itinerary_days": days, "total_estimated_cost": total}).eq("id", itin["id"]).execute().data[0]
    log_history(user["id"], action, "itinerary", itin["id"], {"trip_id": trip["id"], **details})
    return row
