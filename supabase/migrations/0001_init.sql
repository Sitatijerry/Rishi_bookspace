create extension if not exists "uuid-ossp";
create schema if not exists app;

create table if not exists app.profiles (
  id uuid primary key,
  email text unique,
  plan text default 'free',
  created_at timestamp with time zone default now()
);

alter table app.profiles enable row level security;
create policy "profiles are readable by owner" on app.profiles for select using (auth.uid() = id);
create policy "profiles are updatable by owner" on app.profiles for update using (auth.uid() = id);
create policy "profiles are insertable by owner" on app.profiles for insert with check (auth.uid() = id);

create table if not exists app.books (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  author text not null,
  description text,
  published boolean default true,
  asset_path text,
  created_by uuid not null,
  created_at timestamp with time zone default now()
);

alter table app.books enable row level security;
create policy "books are readable when published" on app.books for select using (published = true);
create policy "books are manageable by creator" on app.books for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

create table if not exists app.chapters (
  id uuid primary key default uuid_generate_v4(),
  book_id uuid not null references app.books(id) on delete cascade,
  title text not null,
  idx int not null,
  is_preview boolean default false,
  content_path text,
  created_by uuid not null,
  created_at timestamp with time zone default now()
);

alter table app.chapters enable row level security;
create policy "chapters are readable when preview" on app.chapters for select using (is_preview = true);
create policy "chapters are manageable by creator" on app.chapters for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

create table if not exists app.entitlements (
  user_id uuid primary key,
  product text not null,
  active boolean default true,
  created_at timestamp with time zone default now()
);

alter table app.entitlements enable row level security;
create policy "entitlements readable by owner" on app.entitlements for select using (auth.uid() = user_id);
create policy "entitlements insertable by owner" on app.entitlements for insert with check (auth.uid() = user_id);

create table if not exists app.reader_progress (
  user_id uuid not null,
  chapter_id uuid not null references app.chapters(id) on delete cascade,
  progress int not null check (progress >= 0 and progress <= 100),
  updated_at timestamp with time zone default now(),
  primary key (user_id, chapter_id)
);

alter table app.reader_progress enable row level security;
create policy "progress readable by owner" on app.reader_progress for select using (auth.uid() = user_id);
create policy "progress upsert by owner" on app.reader_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function app.user_has_entitlement(u uuid)
returns boolean language sql stable as $$
  select exists(select 1 from app.entitlements e where e.user_id = u and e.active = true);
$$;

create policy "chapters readable by entitled users" on app.chapters for select using (app.user_has_entitlement(auth.uid()));

insert into storage.buckets (id, name, public) values ('book-assets', 'book-assets', false)
on conflict (id) do nothing;

alter table storage.objects enable row level security;

create policy "read preview assets" on storage.objects for select using (
  bucket_id = 'book-assets' and exists (
    select 1 from app.chapters c where c.content_path = storage.objects.name and c.is_preview = true
  )
);

create policy "read entitled assets" on storage.objects for select using (
  bucket_id = 'book-assets' and app.user_has_entitlement(auth.uid())
);

create policy "manage assets by creator" on storage.objects for all using (
  bucket_id = 'book-assets' and exists (
    select 1 from app.chapters c where c.content_path = storage.objects.name and c.created_by = auth.uid()
  )
) with check (
  bucket_id = 'book-assets' and exists (
    select 1 from app.chapters c where c.content_path = storage.objects.name and c.created_by = auth.uid()
  )
);
