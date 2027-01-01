from fastapi import FastAPI, HTTPException
from pymongo.errors import PyMongoError

from . import auth, shop
from .core import client

app = FastAPI(title="EasyShop API")
app.include_router(auth.router)
app.include_router(shop.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/ready")
def ready():
    try:
        client.admin.command("ping")
    except PyMongoError:
        raise HTTPException(503, "Database unavailable")
    return {"status": "ready"}
