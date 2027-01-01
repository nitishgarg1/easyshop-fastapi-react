import re
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from .core import current_user, db

router = APIRouter(prefix="/api")


class Quantity(BaseModel):
    quantity: int = Field(ge=0, le=20)  # 0 removes the item


class Shipping(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    address: str = Field(min_length=5, max_length=200)


def public(doc):
    return {**{k: v for k, v in doc.items() if k != "_id"}, "id": str(doc["_id"])}


@router.get("/categories")
def categories():
    return sorted(db.products.distinct("category"))


@router.get("/products")
def products(search: str = "", category: str = ""):
    query = {}
    if search:
        query["title"] = {"$regex": re.escape(search), "$options": "i"}
    if category:
        query["category"] = category
    return [public(p) for p in db.products.find(query).limit(60)]


def cart_for(user_id):
    """Prices always come from the database, never from the browser."""
    cart = db.carts.find_one({"user_id": user_id}) or {"items": {}}
    items = []
    for product in db.products.find({"_id": {"$in": list(cart["items"])}}):
        items.append({**public(product), "quantity": cart["items"][product["_id"]]})
    return {"items": items, "total": sum(i["price"] * i["quantity"] for i in items)}


@router.get("/cart")
def get_cart(user=Depends(current_user)):
    return cart_for(user["_id"])


@router.put("/cart/{product_id}")
def set_item(product_id: str, body: Quantity, user=Depends(current_user)):
    if not db.products.find_one({"_id": product_id}):
        raise HTTPException(404, "Product not found")
    field = f"items.{product_id}"
    change = {"$set": {field: body.quantity}} if body.quantity else {"$unset": {field: ""}}
    db.carts.update_one({"user_id": user["_id"]}, change, upsert=True)
    return cart_for(user["_id"])


@router.post("/orders", status_code=201)
def place_order(shipping: Shipping, user=Depends(current_user)):
    cart = cart_for(user["_id"])
    if not cart["items"]:
        raise HTTPException(400, "Your cart is empty")
    order = {
        "user_id": user["_id"],
        "items": [{k: i[k] for k in ("id", "title", "price", "quantity")} for i in cart["items"]],
        "total": cart["total"],
        "shipping": shipping.model_dump(),
        "status": "pending",  # cash on delivery, no payment gateway
        "created_at": datetime.now(timezone.utc),
    }
    order_id = db.orders.insert_one(order).inserted_id
    db.carts.delete_one({"user_id": user["_id"]})
    return {"id": str(order_id)}


@router.get("/orders")
def orders(user=Depends(current_user)):
    found = db.orders.find({"user_id": user["_id"]}, {"user_id": 0}).sort("created_at", -1)
    return [public(o) for o in found]
