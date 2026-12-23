# KenyaLink

Location-based dating website for people in Kenya.

Connect with nearby users by GPS, county (Nairobi, Mombasa, Kisumu, etc.), interests, tribe, religion, and more.

## Core Features (MVP)

- User registration & login (Supabase Auth)
- Profile setup with photos, bio, age, interests, county
- GPS location tracking & nearby matching (PostGIS)
- Swipe / Like / Match
- Real-time chat (Supabase Realtime)
- Photo uploads (Supabase Storage)
- Filters & safety tools

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **Backend / Auth / DB / Realtime / Storage**: Supabase (Postgres + PostGIS)
- **Hosting**: Netlify
- **Repo**: GitHub

## Setup Instructions

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Enable the **PostGIS** extension: Database → Extensions → search "postgis" → enable.
3. Run the SQL schema below in the SQL Editor.
4. Create a Storage bucket named `photos` (public or with RLS).
5. Get your Project URL and Anon Key from Settings → API.

### 2. Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

On Netlify: Site settings → Environment variables (or use the Supabase extension).

### 3. Database Schema (run in Supabase SQL Editor)

```sql
-- Enable PostGIS
create extension if not exists postgis;

-- Profiles
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  full_name text,
  age int,
  gender text,
  bio text,
  interests text[],
  tribe text,
  religion text,
  county text,
  photo_url text,
  location geography(point, 4326),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Likes
create table likes (
  id uuid primary key default gen_random_uuid(),
  liker_id uuid references profiles(id) on delete cascade,
  liked_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique(liker_id, liked_id)
);

-- Matches
create table matches (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid references profiles(id) on delete cascade,
  user2_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user1_id, user2_id)
);

-- Messages
create table messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  sender_id uuid references profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

-- Enable Realtime
alter publication supabase_realtime add table messages;

-- RLS Policies (basic examples - tighten for production)
alter table profiles enable row level security;
create policy "Public profiles are viewable" on profiles for select using (true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Nearby users function
create or replace function nearby_users(lat float, lng float, max_distance_meters int default 50000)
returns table (
  id uuid,
  full_name text,
  age int,
  bio text,
  photo_url text,
  county text,
  distance_meters float
)
language sql
as $$
  select
    p.id,
    p.full_name,
    p.age,
    p.bio,
    p.photo_url,
    p.county,
    st_distance(p.location, st_point(lng, lat)::geography) as distance_meters
  from profiles p
  where p.id != auth.uid()
    and st_dwithin(p.location, st_point(lng, lat)::geography, max_distance_meters)
  order by distance_meters;
$$;
```

### 4. Local Development

```bash
npm install
npm run dev
```

### 5. Deploy to Netlify

1. Connect this GitHub repo to your Netlify site (kenyalink).
2. Set environment variables.
3. Deploy.

## Kenya Localization Ideas

- County / town filters
- Sheng language support
- M-Pesa for premium features
- Student / Professional / Church modes
- Tribe & religion filters

## Next Steps

- Implement full auth flow with `@supabase/ssr`
- Photo upload UI
- Chat UI with realtime subscriptions
- Match logic (mutual likes)
- Notifications
- Reporting & blocking
- Premium subscriptions

Built for Kenya. Connect with people near you.
