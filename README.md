# Personalized Travel Itinerary Planner

AI-powered full-stack app: **React (Vite)** frontend, **FastAPI** backend, **Supabase** (Postgres) database, groq for itinerary generation.

```
travel-planner/
  supabase/schema.sql     tables: users, trips, itineraries, preferences, saved_places, history
  backend/                FastAPI REST API (JWT auth, AI generation, CRUD)
  frontend/               React dashboard (trip builder, itinerary viewer, explore, saved, history)
```

## 1. Database (Supabase)
1. Create a project at supabase.com.
2. Open **SQL Editor**, paste `supabase/schema.sql`, run it.
3. From **Project Settings > API** copy the project URL and the `service_role` key (keep it server-side only).

## 2. Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                   # fill in the values
uvicorn app.main:app --reload --port 8000
```
API docs: http://localhost:8000/docs
Without `ANTHROPIC_API_KEY` the app still works and uses a rule-based fallback generator.

## 3. Frontend
```bash
cd frontend
npm install
npm run dev                                            # http://localhost:5173
```
Vite proxies `/api` to `http://localhost:8000`. For production set `VITE_API_URL` to your API URL.

## API summary
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Create account / sign in (returns JWT) |
| GET | /api/auth/me | Current user |
| GET/POST | /api/trips | List / create trips |
| GET/PATCH/DELETE | /api/trips/{id} | Read / update (archive, share) / delete |
| GET | /api/trips/{id}/itinerary | Saved itinerary or null |
| POST | /api/trips/{id}/generate | AI-generate full itinerary |
| POST | /api/trips/{id}/days/{n}/regenerate | Regenerate one day (optional instruction) |
| PUT | /api/itineraries/{id}/days/{n} | Save manual edits to a day |
| GET/POST/DELETE | /api/places | Saved places |
| GET | /api/history | Activity log |
| GET | /api/explore?category= | Trending destinations |
| GET/PUT | /api/preferences | User settings |
