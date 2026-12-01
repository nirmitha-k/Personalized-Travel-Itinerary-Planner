# Personalized Travel Itinerary Planner — Project Documentation

This document describes the application's current features and organizes them into five functional milestones. The milestone grouping is a project-documentation structure, not a claim about the order or dates in which each feature was implemented.

## 1. Project Description

Personalized Travel Itinerary Planner helps travelers create trips and build a day-by-day plan based on destination, dates, travel style, pace, interests, group size, budget, and notes. The application provides an AI-assisted generator, a rule-based fallback, editable and regenerable itinerary days, destination discovery, saved places, and trip activity history.

The frontend is a React single-page app built with Vite. A FastAPI backend provides authentication and REST endpoints. Supabase PostgreSQL stores user, trip, itinerary, preference, saved-place, and history data. The application can be deployed as two Vercel Services in one project.

## 2. Scenarios

### New traveler plans a trip

1. Register with a name, email, and password.
2. Open the trip planner and enter a destination and dates.
3. Select travel style, pace, interests, group size, daily budget, and optional notes.
4. Generate the itinerary and review its daily activities, estimated costs, dining suggestions, stay, and transit notes.

### Traveler refines a plan

1. Open a trip from the dashboard.
2. Edit an activity's name, description, duration, or cost.
3. Save an activity to the saved-places list or regenerate one day with an optional instruction.
4. Review the daily budget estimate and regenerate the whole itinerary if needed.

### Returning traveler manages trips

Sign in to see trip cards and upcoming trip counts, open a trip, remove a trip, browse saved activities, and review the activity history.

### Traveler discovers a destination

Browse destination cards, filter by category, inspect details and highlights, then open the trip planner with the selected destination prefilled.

### AI provider is unavailable

The backend uses its built-in rule-based itinerary generator when no Groq key is configured or AI generation fails. Destination lookup also accepts the entered name if Nominatim is unavailable.

## 3. Technical Architecture

The browser app communicates with the FastAPI backend over JSON endpoints. In the Vercel deployment, requests to `/api/*` are routed to the backend service, while page and asset requests are routed to the frontend service. The backend reads and writes Supabase data and can call Groq and Nominatim. Authentication uses bcrypt password hashes and JWT bearer tokens.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the component diagram, detailed request flow, environment variables, and Vercel service routing.

## 4. Pre-requisites

- Python 3.10 or later and pip
- Node.js 18 or later and npm
- A Supabase project with `supabase/schema.sql` applied
- Supabase project URL and service-role key for the backend
- A strong `JWT_SECRET`
- Optional Groq API key for provider-backed itinerary generation
- For the single-project Vercel deployment: a Vercel account/project with Vercel Services enabled (currently beta)

Do not expose the Supabase service-role key or JWT signing secret in frontend environment variables or browser code.

## 5. Project Workflow

- **Milestone 1 — Foundation and data model:** establish the frontend/backend structure and define the database schema.
- **Milestone 2 — Backend and authentication:** implement user registration/login, JWT authentication, and API access to persisted data.
- **Milestone 3 — Trip planning experience:** provide the public landing/authentication pages, protected dashboard, and multi-step trip form.
- **Milestone 4 — Itinerary and traveler tools:** generate, edit, and regenerate itineraries; support exploration, saved places, preferences, and history.
- **Milestone 5 — Deployment and verification:** connect the frontend and FastAPI services in Vercel, configure secrets and routing, then verify key user flows.

## 6. Milestone 1: Foundation and Data Model

Activities:

- Organize the repository into `frontend/`, `backend/`, and `supabase/`.
- Define the Supabase tables for users, trips, itineraries, preferences, saved places, and history.
- Add user-scoped foreign keys, useful indexes, and row-level security.
- Define environment-based backend configuration for Supabase, JWT, CORS, and optional Groq settings.
- Establish frontend and backend local-development entrypoints.

## 7. Milestone 2: Backend and Authentication

Activities:

- Implement registration and login endpoints with email validation and password hashing.
- Issue and validate JWT bearer tokens and expose the authenticated-user endpoint.
- Implement authenticated REST routes for trips, itinerary days, saved places, history, exploration, and preferences.
- Restrict user-owned reads and writes to the authenticated user.
- Record important activity events and provide an API health endpoint.

## 8. Milestone 3: Trip Planning Experience

Activities:

- Build a public landing page and registration/sign-in forms.
- Add session restoration, sign-out, and a protected application layout.
- Show the traveler's trips and high-level trip counts on the dashboard.
- Collect a destination, dates, style, pace, interests, group size, budget, and optional notes in the trip planner.
- Validate the trip request on the backend, including date order and the maximum trip length.

## 9. Milestone 4: Itinerary and Traveler Tools

Activities:

- Generate a multi-day itinerary using Groq when configured.
- Provide a rule-based fallback when AI is not configured or available.
- Display daily activity, dining, stay, transit, and budget information.
- Allow users to edit itinerary activity details and regenerate one day or the full trip.
- Support destination exploration, saved places, and activity history.
- Provide the backend preferences endpoints for user settings.

## 10. Milestone 5: Deployment and Verification

Activities:

- Configure Vercel Services for independent frontend and FastAPI builds within the same project.
- Route `/api/*` to the backend and remaining paths to the Vite frontend.
- Add Supabase and JWT secrets as server-side Vercel environment variables; add the Groq key if desired.
- Apply the Supabase schema and verify the backend health endpoint after deployment.
- Smoke-test registration, login, trip creation, itinerary generation/editing, and saved places.
- Confirm function duration limits are compatible with AI calls, which can wait up to 90 seconds.

## 11. Exploring the Website’s Web Pages

| Page | Route | What it provides |
|---|---|---|
| Landing | `/` | Product introduction and links to sign in, register, or start planning |
| Sign in | `/login` | Existing-user authentication |
| Registration | `/register` | Account creation |
| Dashboard | `/app` | Trip overview, counts, trip cards, and trip deletion |
| Plan a trip | `/app/plan` | Multi-step destination, dates, preferences, group, budget, and notes form |
| Trip and itinerary | `/app/trips/:id` | Trip details, itinerary generation, day navigation, activity editing, saved places, and regeneration |
| Explore | `/app/explore` | Destination cards, category filters, destination details, and a prefilled planning link |
| Saved places | `/app/saved` | Saved itinerary activities and links back to their trips |
| Trip history | `/app/history` | Timeline of recorded trip and itinerary actions |

All `/app` pages require a signed-in user. The main navigation links to the dashboard, trip planner, Explore, Saved places, and Trip history.

## 12. Conclusion

The project combines a React travel-planning interface, authenticated FastAPI endpoints, Supabase persistence, and optional Groq-powered itinerary generation. Vercel Services can host the frontend and backend together, provided the service routing, environment variables, database schema, and function duration settings are configured and verified.
