-- Storage Bin Catalog schema
-- Paste this into Supabase SQL Editor (New Query) and run it.

create extension if not exists "pgcrypto";

create table if not exists bins (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  location text,
  items text[] not null default '{}',
  notes text,
  photos text[] not null default '{}', -- storage paths within the bin-photos bucket, e.g. "<bin-id>/<uuid>.jpg"
  created_at timestamptz not null default now()
);

-- Keep bins searchable/sortable by number
create index if not exists bins_number_idx on bins (number);

-- Row Level Security
alter table bins enable row level security;

-- This app has no login step (per the project's scope: personal/garage use,
-- QR codes link straight to a public detail page). The anon key is public,
-- so these policies let anyone with that key read and write bins. That's a
-- reasonable tradeoff for a private household catalog, but do not reuse this
-- schema/key setup for anything with sensitive data.
create policy "Public read access" on bins
  for select using (true);

create policy "Public insert access" on bins
  for insert with check (true);

create policy "Public update access" on bins
  for update using (true);

create policy "Public delete access" on bins
  for delete using (true);

-- Storage policies for the bin-photos bucket.
-- Run this after creating the "bin-photos" bucket in the Storage UI (mark it Public).
create policy "Public read bin photos" on storage.objects
  for select using (bucket_id = 'bin-photos');

create policy "Public upload bin photos" on storage.objects
  for insert with check (bucket_id = 'bin-photos');

create policy "Public delete bin photos" on storage.objects
  for delete using (bucket_id = 'bin-photos');
