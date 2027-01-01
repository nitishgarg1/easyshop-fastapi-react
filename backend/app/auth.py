import bcrypt
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from pymongo.errors import DuplicateKeyError

from .core import create_token, current_user, db

router = APIRouter(prefix="/api/auth")


class Credentials(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=8, max_length=64)


def session(user_id, email):
    return {"token": create_token(user_id), "email": email}


@router.post("/register", status_code=201)
def register(body: Credentials):
    email = body.email.lower()
    try:
        hashed = bcrypt.hashpw(body.password.encode()[:72], bcrypt.gensalt())
        result = db.users.insert_one({"email": email, "password": hashed})
    except DuplicateKeyError:
        raise HTTPException(409, "Email already registered")
    return session(result.inserted_id, email)


@router.post("/login")
def login(body: Credentials):
    user = db.users.find_one({"email": body.email.lower()})
    if not user or not bcrypt.checkpw(body.password.encode()[:72], user["password"]):
        raise HTTPException(401, "Wrong email or password")
    return session(user["_id"], user["email"])


@router.get("/me")
def me(user=Depends(current_user)):
    return {"email": user["email"]}
