-- RegalaMatch. Ejecutar completo en Supabase > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.participants(
 id uuid primary key default gen_random_uuid(),
 name text not null unique check(char_length(trim(name)) between 2 and 60),
 created_at timestamptz not null default now()
);
create table if not exists public.gifts(
 id uuid primary key default gen_random_uuid(),
 participant_id uuid not null references public.participants(id) on delete cascade,
 title text not null check(char_length(trim(title)) between 1 and 120),
 description text not null default '',
 url text not null default '',
 image_url text,
 created_at timestamptz not null default now()
);
alter table public.participants enable row level security;
alter table public.gifts enable row level security;
-- Primera versión abierta: cualquier persona con el enlace puede ver y modificar listas.
create policy "public read participants" on public.participants for select to anon,authenticated using(true);
create policy "public add participants" on public.participants for insert to anon,authenticated with check(true);
create policy "public update participants" on public.participants for update to anon,authenticated using(true) with check(true);
create policy "public delete participants" on public.participants for delete to anon,authenticated using(true);
create policy "public read gifts" on public.gifts for select to anon,authenticated using(true);
create policy "public add gifts" on public.gifts for insert to anon,authenticated with check(true);
create policy "public update gifts" on public.gifts for update to anon,authenticated using(true) with check(true);
create policy "public delete gifts" on public.gifts for delete to anon,authenticated using(true);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('gift-photos','gift-photos',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
create policy "public view gift photos" on storage.objects for select to anon,authenticated using(bucket_id='gift-photos');
create policy "public upload gift photos" on storage.objects for insert to anon,authenticated with check(bucket_id='gift-photos');
create policy "public update gift photos" on storage.objects for update to anon,authenticated using(bucket_id='gift-photos') with check(bucket_id='gift-photos');
create policy "public delete gift photos" on storage.objects for delete to anon,authenticated using(bucket_id='gift-photos');