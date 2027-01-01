"""Creates indexes and loads products. Safe to re-run; run one copy at a time."""
import json
import os
from pathlib import Path

from pymongo import MongoClient


def indexes(db):
    db.users.create_index("email", unique=True)
    db.carts.create_index("user_id", unique=True)
    db.products.create_index("category")
    db.orders.create_index("user_id")


def seed_products(db):
    for product in json.loads((Path(__file__).parent / "products.json").read_text()):
        db.products.update_one({"_id": product["_id"]}, {"$setOnInsert": product}, upsert=True)


if __name__ == "__main__":
    db = MongoClient(os.getenv("MONGO_URI", "mongodb://localhost:27017"))[os.getenv("MONGO_DB", "easyshop")]
    for step in (indexes, seed_products):
        if db.migrations.find_one({"_id": step.__name__}):
            print("skip ", step.__name__)
            continue
        step(db)
        db.migrations.insert_one({"_id": step.__name__})
        print("apply", step.__name__)
