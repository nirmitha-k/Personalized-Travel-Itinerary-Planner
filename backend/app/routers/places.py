from fastapi import APIRouter, Depends, HTTPException

from ..auth import current_user
from ..db import get_db
from ..schemas import PlaceIn
from .trips import own_trip

router = APIRouter(prefix="/places", tags=["places"])


@router.get("")
def list_places(user: dict = Depends(current_user)):
    return get_db().table("saved_places").select("*").eq("user_id", user["id"]).order("created_at", desc=True).execute().data


@router.post("", status_code=201)
def save_place(body: PlaceIn, user: dict = Depends(current_user)):
    if body.trip_id:
        own_trip(user, body.trip_id)
    return get_db().table("saved_places").insert({"user_id": user["id"], **body.model_dump()}).execute().data[0]


@router.delete("/{place_id}", status_code=204)
def delete_place(place_id: str, user: dict = Depends(current_user)):
    res = get_db().table("saved_places").delete().eq("id", place_id).eq("user_id", user["id"]).execute()
    if not res.data:
        raise HTTPException(404, "Place not found")
