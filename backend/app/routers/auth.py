from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import create_token, current_user, hash_password, verify_password
from ..db import get_db, log_history
from ..schemas import Login, Register

router = APIRouter(prefix="/auth", tags=["auth"])


def _session(user: dict) -> dict:
    return {"token": create_token(user["id"]), "user": {"id": user["id"], "email": user["email"], "name": user["name"]}}


@router.post("/register", status_code=201)
def register(body: Register):
    db = get_db()
    email = body.email.lower()
    if db.table("users").select("id").eq("email", email).limit(1).execute().data:
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")
    user = db.table("users").insert({"email": email, "name": body.name.strip(), "password_hash": hash_password(body.password)}).execute().data[0]
    db.table("preferences").insert({"user_id": user["id"]}).execute()
    log_history(user["id"], "REGISTER", "user", user["id"])
    return _session(user)


@router.post("/login")
def login(body: Login):
    res = get_db().table("users").select("*").eq("email", body.email.lower()).limit(1).execute()
    user = res.data[0] if res.data else None
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")
    return _session(user)


@router.get("/me")
def me(user: dict = Depends(current_user)):
    return user
