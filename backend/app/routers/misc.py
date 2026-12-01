from typing import Optional

from fastapi import APIRouter, Depends

from ..auth import current_user
from ..db import get_db
from ..schemas import PrefsUpdate

router = APIRouter(tags=["misc"])

EXPLORE = [
    {"name": "Goa", "category": "Beach", "tag": "Tropical", "rating": 4.8, "reviews": 12000, "price": 2, "best_time": "November to February", "avg_budget": 3500, "overview": "Beaches, Portuguese heritage and nightlife on India's west coast.", "highlights": ["Fort Aguada", "Dudhsagar Falls", "Fontainhas"]},
    {"name": "Jaipur", "category": "Cultural", "tag": "Heritage", "rating": 4.9, "reviews": 8500, "price": 2, "best_time": "October to March", "avg_budget": 3000, "overview": "The Pink City of palaces, forts and bazaars.", "highlights": ["Amber Fort", "City Palace", "Hawa Mahal"]},
    {"name": "Leh Ladakh", "category": "Mountain", "tag": "Adventure", "rating": 4.9, "reviews": 5000, "price": 3, "best_time": "June to September", "avg_budget": 5000, "overview": "High-altitude desert, monasteries and mountain passes.", "highlights": ["Pangong Lake", "Nubra Valley", "Khardung La"]},
    {"name": "Manali", "category": "Mountain", "tag": "Nature", "rating": 4.7, "reviews": 15000, "price": 2, "best_time": "March to June", "avg_budget": 3500, "overview": "Himalayan hill station with snow peaks and apple orchards.", "highlights": ["Rohtang Pass", "Solang Valley", "Old Manali cafes"]},
    {"name": "Mumbai", "category": "City", "tag": "Metropolitan", "rating": 4.8, "reviews": 25000, "price": 3, "best_time": "November to February", "avg_budget": 5000, "overview": "Colonial landmarks, street food and the Arabian Sea.", "highlights": ["Gateway of India", "Marine Drive", "Elephanta Caves"]},
    {"name": "Varanasi", "category": "Cultural", "tag": "Spiritual", "rating": 4.9, "reviews": 6000, "price": 1, "best_time": "October to March", "avg_budget": 2500, "overview": "One of the oldest living cities, built along the Ganga ghats.", "highlights": ["Ganga Aarti", "Sarnath", "Kachori Gali"]},
    {"name": "Udaipur", "category": "Beach", "tag": "Romantic", "rating": 4.8, "reviews": 7000, "price": 3, "best_time": "September to March", "avg_budget": 4500, "overview": "Lakes, palaces and sunset boat rides.", "highlights": ["City Palace", "Lake Pichola", "Sajjangarh"]},
    {"name": "Hyderabad", "category": "Food", "tag": "Historic", "rating": 4.7, "reviews": 11000, "price": 2, "best_time": "October to February", "avg_budget": 3000, "overview": "Biryani, Charminar and a thriving tech-city nightlife.", "highlights": ["Charminar", "Golconda Fort", "Hussain Sagar"]},
    {"name": "Bengaluru", "category": "City", "tag": "Tech city", "rating": 4.6, "reviews": 18000, "price": 2, "best_time": "Year-round", "avg_budget": 3500, "overview": "Gardens, breweries and a strong cafe culture.", "highlights": ["Lalbagh", "Cubbon Park", "Church Street"]},
    {"name": "Rishikesh", "category": "Mountain", "tag": "Adventure", "rating": 4.8, "reviews": 9000, "price": 1, "best_time": "September to November", "avg_budget": 2000, "overview": "Yoga capital with white-water rafting on the Ganga.", "highlights": ["Laxman Jhula", "River rafting", "Ganga Aarti"]},
]


@router.get("/explore")
def explore(category: Optional[str] = None, _: dict = Depends(current_user)):
    return [d for d in EXPLORE if not category or category == "All" or d["category"].lower() == category.lower()]


@router.get("/history")
def history(limit: int = 50, user: dict = Depends(current_user)):
    limit = max(1, min(limit, 200))
    return get_db().table("history").select("*").eq("user_id", user["id"]).order("created_at", desc=True).limit(limit).execute().data


@router.get("/preferences")
def get_prefs(user: dict = Depends(current_user)):
    db = get_db()
    res = db.table("preferences").select("*").eq("user_id", user["id"]).limit(1).execute()
    return res.data[0] if res.data else db.table("preferences").insert({"user_id": user["id"]}).execute().data[0]


@router.put("/preferences")
def put_prefs(body: PrefsUpdate, user: dict = Depends(current_user)):
    get_prefs(user)
    patch = body.model_dump(exclude_none=True)
    db = get_db()
    if not patch:
        return get_prefs(user)
    return db.table("preferences").update(patch).eq("user_id", user["id"]).execute().data[0]
