# KenyaLink

Location-based dating website for people in Kenya.

Connect with nearby users by GPS, county (Nairobi, Mombasa, Kisumu, etc.), interests, tribe, religion, and more.

**Live demo (frontend ready, backend needs Supabase keys):** https://kenyalink.netlify.app

## Core Features (MVP Progress)

- [x] User registration & login (Supabase Auth) — pages added
- [x] Profile setup with photos (URL), bio, age, interests, county, tribe, religion + GPS location
- [x] Nearby matching UI (swipe) with Supabase RPC fallback to mock data
- [x] Like / Match creation logic
- [x] Matches list
- [x] Real-time chat (Supabase Realtime)
- [ ] Photo uploads (Supabase Storage) — currently URL
- [ ] Full filters, notifications, reports, M-Pesa premium

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **Backend / Auth / DB / Realtime / Storage**: Supabase (Postgres + PostGIS)
- **Hosting**: Netlify
- **Repo**: https://github.com/gachiesamuel14/kenyalink

## Setup Instructions

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Enable the **PostGIS** extension: Database → Extensions → search "postgis" → enable.
3. Run the SQL schema below in the SQL Editor.
4. Create a Storage bucket named `photos` (optional for now).
5. Get your Project URL and Anon Key from Settings → API.
6. **Important**: Enable Email auth or disable confirmations for testing in Authentication settings.

### 2. Environment Variables

In Netlify: Site settings → Environment variables → Add:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Redeploy after setting them.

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

-- RLS Policies (basic — tighten for production)
alter table profiles enable row level security;
create policy "Public profiles are viewable" on profiles for select using (true);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

alter table likes enable row level security;
create policy "Users can insert likes" on likes for insert with check (auth.uid() = liker_id);
create policy "Users can view likes" on likes for select using (true);

alter table matches enable row level security;
create policy "Users can view own matches" on matches for select using (auth.uid() = user1_id or auth.uid() = user2_id);
create policy "Users can insert matches" on matches for insert with check (true);

alter table messages enable row level security;
create policy "Users can view messages in their matches" on messages for select using (true);
create policy "Users can send messages" on messages for insert with check (auth.uid() = sender_id);

-- Nearby users function
create or replace function nearby_users(lat float, lng float, max_distance_meters int default 50000)
returns table (
  id uuid,
  full_name text,
  age int,
  bio text,
  photo_url text,
  county text,
  interests text[],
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
    p.interests,
    st_distance(p.location, st_point(lng, lat)::geography) as distance_meters
  from profiles p
  where p.id != auth.uid()
    and p.location is not null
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

The site is already created. Connect the GitHub repo if not already, set the env vars above, and deploy.

## Kenya Localization Ideas

- County / town filters
- Sheng language support
- M-Pesa for premium features (via Daraja API or Flutterwave)
- Student / Professional / Church modes
- Tribe & religion filters

## Next Steps

- Photo upload with Supabase Storage
- Better match detection & notifications
- Reporting & blocking system
- Premium subscriptions
- Mobile app (React Native)

Built for Kenya. Connect with people near you.
