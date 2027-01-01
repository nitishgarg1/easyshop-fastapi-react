# EasyShop (React + FastAPI + MongoDB)

Needs Python 3.10+, Node 22 and MongoDB on localhost:27017.

## 1. Migration
    cd migration
    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    python migrate.py

## 2. Backend (new terminal)
    cd backend
    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    export JWT_SECRET=$(openssl rand -hex 32)
    uvicorn app.main:app --reload

## 3. Frontend (new terminal)
    cd frontend
    npm install
    npm run dev

App: http://localhost:5173, API docs: http://localhost:8000/docs
