create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email varchar unique not null,
  name varchar not null,
  password_hash varchar not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  destination varchar not null,
  start_date date not null,
  end_date date not null,
  preferences jsonb not null default '{}',
  is_archived boolean default false,
  is_shared boolean default false,
  created_at timestamptz default now()
);

create table if not exists itineraries (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  destination varchar not null,
  duration_days int4 not null,
  total_estimated_cost numeric default 0,
  itinerary_days jsonb not null default '[]',
  notes text,
  created_at timestamptz default now()
);

create table if not exists preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references users(id) on delete cascade,
  theme varchar default 'light',
  notifications_enabled boolean default true,
  currency varchar default 'INR',
  settings jsonb default '{}',
  created_at timestamptz default now()
);

create table if not exists saved_places (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  name varchar not null,
  description text,
  location_type varchar,
  latitude numeric,
  longitude numeric,
  created_at timestamptz default now()
);

create table if not exists history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  action varchar not null,
  entity_type varchar,
  entity_id uuid,
  details jsonb default '{}',
  created_at timestamptz default now()
);

create index if not exists idx_trips_user on trips(user_id);
create index if not exists idx_itin_trip on itineraries(trip_id);
create index if not exists idx_places_user on saved_places(user_id);
create index if not exists idx_history_user on history(user_id, created_at desc);

-- Backend uses the service-role key (bypasses RLS). RLS with no policies blocks the anon key.
alter table users enable row level security;
alter table trips enable row level security;
alter table itineraries enable row level security;
alter table preferences enable row level security;
alter table saved_places enable row level security;
alter table history enable row level security;
