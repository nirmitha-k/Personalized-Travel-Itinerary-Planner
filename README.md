# Personalized Travel Itinerary Planner

An AI-assisted trip-planning web application built with **React and Vite**, **FastAPI**, and **Supabase PostgreSQL**. Travelers can create trips, generate and refine day-by-day itineraries, save places, and review activity history.

https://personalized-travel-itinerary-plann-alpha.vercel.app/

## Project structure

```text
travel-planner/
  backend/                  FastAPI API, authentication, and itinerary generation
  frontend/                 React single-page application
  supabase/schema.sql       Database schema and row-level security setup
  vercel.json               Vercel Services routing for frontend and API
  ARCHITECTURE.md           System components, data flow, and deployment design
  PROJECT_DOCUMENTATION.md  Project scenarios, milestones, and page guide
```

## Prerequisites

- Python 3.10 or later
- Node.js 18 or later and npm
- A Supabase project
- A Groq API key for AI-generated itineraries (optional; a built-in fallback is available)
- A Vercel project with **Services** enabled for the single-project deployment described below

## Local setup

### 1. Configure Supabase

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
3. Copy the project URL and service-role key from **Project Settings > API**. Keep the service-role key on the server only.

### 2. Configure and run the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Edit `backend/.env` with the Supabase values and a strong, unique `JWT_SECRET`. `GROQ_API_KEY` is optional. Then start the API:

```powershell
uvicorn app.main:app --reload --port 8000
```

The API health endpoint is `http://localhost:8000/api/health`; interactive API documentation is at `http://localhost:8000/docs`.

### 3. Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. During local development, Vite proxies `/api` to `http://localhost:8000`.

## Deploy frontend and backend to Vercel

The root [`vercel.json`](vercel.json) defines two Vercel Services: the Vite frontend and the FastAPI backend. Set the Vercel project root to the repository root, not `frontend/`. Vercel Services are currently in beta; enable the feature for the project before deploying.

Configure these environment variables in Vercel:

| Variable | Required | Where it is used |
|---|---:|---|
| `SUPABASE_URL` | Yes | Backend database access |
| `SUPABASE_SERVICE_KEY` | Yes | Backend-only Supabase service-role access |
| `JWT_SECRET` | Yes | Signing application login tokens; use a strong random value |
| `GROQ_API_KEY` | No | Backend itinerary generation; without it or when AI is unavailable, the built-in planner is used |
| `GROQ_MODEL` | No | Backend Groq model; defaults to `openai/gpt-oss-20b` |
| `CORS_ORIGINS` | Usually no for same-origin Vercel routing | Comma-separated allowed browser origins if the API is called cross-origin |

The frontend defaults to the same-origin `/api` path, which the Vercel routing configuration sends to FastAPI. Do not expose `SUPABASE_SERVICE_KEY` or `JWT_SECRET` through a `VITE_` variable. Verify `/api/health`, registration/login, database access, and itinerary generation after deployment. Groq requests can take up to 90 seconds, so confirm the deployed function's duration limit supports the app's AI calls.

For local development, keep using the separate Vite and FastAPI commands above. See [ARCHITECTURE.md](ARCHITECTURE.md) for the deployment flow and [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) for scenarios, milestones, and a page-by-page guide.

## API summary

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Create an account or sign in; returns a JWT |
| GET | `/api/auth/me` | Get the authenticated user |
| GET/POST | `/api/trips` | List or create trips |
| GET/PATCH/DELETE | `/api/trips/{id}` | Read, update, archive/share flags, or delete a trip |
| GET | `/api/trips/{id}/itinerary` | Get the latest itinerary |
| POST | `/api/trips/{id}/generate` | Generate an itinerary |
| POST | `/api/trips/{id}/days/{n}/regenerate` | Regenerate one day |
| PUT | `/api/itineraries/{id}/days/{n}` | Save edits to a day |
| GET/POST/DELETE | `/api/places` | List, save, or delete saved places |
| GET | `/api/history` | Get the user's activity history |
| GET | `/api/explore?category=` | Browse destinations by category |
| GET/PUT | `/api/preferences` | Get or update user preferences |
