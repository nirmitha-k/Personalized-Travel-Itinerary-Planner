# Technical Architecture

## System overview

The application is a browser-based React single-page application backed by a FastAPI JSON API and Supabase PostgreSQL. Vercel Services builds the frontend and backend independently but deploys them under one project and domain.

```mermaid
flowchart LR
    Browser[Browser: React + Vite]
    Router[Vercel Services routing]
    Frontend[Vite frontend service]
    API[FastAPI backend service]
    DB[(Supabase PostgreSQL)]
    Groq[Groq API]
    OSM[OpenStreetMap Nominatim]

    Browser -->|Pages and static assets| Router
    Router -->|Non-API paths| Frontend
    Browser -->|Same-origin /api/* requests with JWT| Router
    Router -->|/api/*| API
    API -->|Supabase service key, server-side only| DB
    API -->|Optional itinerary generation| Groq
    API -->|Destination lookup| OSM
```

## Components

### Frontend

- React 18, React Router, and Vite live in `frontend/`.
- `frontend/src/api.js` sends JSON requests to `/api` by default and adds the JWT bearer token from browser local storage.
- `frontend/src/auth.jsx` restores the current session and exposes login, registration, and logout actions.
- Authenticated pages are nested under `/app`; the route guard redirects signed-out visitors to `/login`.
- The development Vite server proxies `/api` to the local FastAPI server. Production requests use Vercel's same-origin `/api/*` rewrite.

### Backend

- FastAPI application entrypoint: `backend/app/main.py`; Vercel loads it as `app.main:app` with `backend/` as the service root.
- Routers under `backend/app/routers/` implement authentication, trip and itinerary operations, saved places, exploration, history, and preferences.
- `backend/app/auth.py` hashes passwords with bcrypt and signs/verifies JWTs with the server-side `JWT_SECRET`.
- `backend/app/db.py` creates the Supabase client using server-side environment variables.
- `backend/app/ai.py` uses Groq when configured and falls back to a deterministic built-in itinerary generator if the AI provider is unavailable.
- Destination checks use OpenStreetMap Nominatim; if the lookup service is unavailable, the typed destination is accepted.

### Data

`supabase/schema.sql` creates the `users`, `trips`, `itineraries`, `preferences`, `saved_places`, and `history` tables and enables row-level security. The API accesses them using the Supabase service-role key; that key must never be sent to the browser or committed to source control.

## Request and data flow

1. The browser requests a page from the Vercel frontend service.
2. The frontend calls `/api/...` on the same origin; the Vercel rewrite forwards that path to the FastAPI service.
3. Protected API endpoints validate the bearer JWT, resolve the user, and scope user-owned database operations by that user ID.
4. The backend reads or writes Supabase records. It can call Groq for itinerary generation and Nominatim for destination lookup.
5. JSON responses return through Vercel to the frontend.

## Vercel deployment

The repository-root `vercel.json` declares:

- `frontend`, rooted at `frontend/`, for Vite's production build.
- `backend`, rooted at `backend/`, with `app.main:app` as its FastAPI entrypoint.
- A rewrite from `/api/*` to the backend and a catch-all rewrite to the frontend.

Keep the Vercel project root at the repository root so it can discover the service configuration. Add `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, and `JWT_SECRET` to the Vercel environment configuration; add `GROQ_API_KEY` to enable provider-backed itinerary generation. `VITE_API_URL` is not required for the single-domain setup because the frontend defaults to `/api`.

Vercel Services is a beta feature. The backend's Groq HTTP request timeout is 90 seconds, so confirm function duration limits before relying on AI generation in production. Check Vercel's current limits for the chosen plan.

## Local development

Run FastAPI from `backend/` on port 8000 and Vite from `frontend/` on port 5173. Vite's development proxy makes local API calls follow the same `/api` path used in production.
