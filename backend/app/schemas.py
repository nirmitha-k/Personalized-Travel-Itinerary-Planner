from datetime import date
from typing import Literal, Optional
import re

from pydantic import BaseModel, EmailStr, Field,field_validator, model_validator

MAX_TRIP_DAYS = 14


class Register(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class Login(BaseModel):
    email: EmailStr
    password: str = Field(max_length=72)


class Prefs(BaseModel):
    pace: Literal["relaxed", "moderate", "fast"] = "moderate"
    style: str = Field("cultural", max_length=30)
    interests: list[str] = Field(default_factory=list, max_length=12)
    group_size: int = Field(1, ge=1, le=50)
    budget_per_day: float = Field(2000, ge=0)  # INR per person
    notes: str = Field("", max_length=500)


class TripIn(BaseModel):
    destination: str = Field(min_length=1, max_length=120)
    start_date: date
    end_date: date
    preferences: Prefs = Field(default_factory=Prefs)

    @model_validator(mode="after")
    def check_dates(self):
        n = (self.end_date - self.start_date).days + 1
        if n < 1:
            raise ValueError("end_date must be on or after start_date")
        if n > MAX_TRIP_DAYS:
            raise ValueError(f"Trips are limited to {MAX_TRIP_DAYS} days")
        return self

    @field_validator("destination")
    @classmethod
    def clean_destination(cls, v: str) -> str:
        v = " ".join(v.split())
        if len(re.findall(r"[^\W\d_]", v)) < 2 or not re.fullmatch(r"[\w\s.,'’()\-]+", v):
            raise ValueError("Enter a real city, town or region name")
        return v


class TripUpdate(BaseModel):
    destination: Optional[str] = Field(None, min_length=1, max_length=120)
    preferences: Optional[Prefs] = None
    is_archived: Optional[bool] = None
    is_shared: Optional[bool] = None


class Slot(BaseModel):
    name: str
    description: str = ""
    minutes: int = Field(60, ge=0)
    cost: float = Field(0, ge=0)  # INR per person


class DayPlan(BaseModel):
    day: int
    date: str
    morning: Slot
    afternoon: Slot
    evening: Slot
    dining: list[str] = Field(default_factory=list)
    dining_cost: float = Field(0, ge=0)
    stay: str = ""
    transit: str = ""


class RegenerateIn(BaseModel):
    instruction: str = Field("", max_length=300)


class PlaceIn(BaseModel):
    trip_id: Optional[str] = None
    name: str = Field(min_length=1, max_length=200)
    description: str = ""
    location_type: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class PrefsUpdate(BaseModel):
    theme: Optional[Literal["light", "dark"]] = None
    notifications_enabled: Optional[bool] = None
    currency: Optional[str] = Field(None, max_length=3)
