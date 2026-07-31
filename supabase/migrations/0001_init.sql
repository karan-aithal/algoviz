-- AlgoViz: profiles + cloud workspaces.
-- Apply via `supabase db push` or by pasting into the SQL editor.

-- ── profiles ─────────────────────────────────────────────────────────────────
-- auth.users is not readable by the client, so a public workspace page needs a
-- separate table to show who owns it.

create table if not exists public.profiles (
  id           uuid primary key references auth.users on delete cascade,
  username     text unique not null,
  display_name text,
  avatar_url   text,
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles are publicly readable"
  on public.profiles for select using (true);

create policy "users insert their own profile"
  on public.profiles for insert with check (id = auth.uid());

create policy "users update their own profile"
  on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- ── workspaces ───────────────────────────────────────────────────────────────
-- Contents are one jsonb blob (files, folders, layout, notepad, annotation).
-- See apps/web/src/lib/workspace.ts for the shape.

create table if not exists public.workspaces (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users on delete cascade,
  name        text not null default 'Untitled workspace',
  is_public   boolean not null default false,
  data        jsonb not null default '{}'::jsonb,
  forked_from uuid references public.workspaces on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists workspaces_owner_updated_idx
  on public.workspaces (owner_id, updated_at desc);

alter table public.workspaces enable row level security;

create policy "read own or public workspaces"
  on public.workspaces for select using (is_public or owner_id = auth.uid());

create policy "insert own workspaces"
  on public.workspaces for insert with check (owner_id = auth.uid());

create policy "update own workspaces"
  on public.workspaces for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "delete own workspaces"
  on public.workspaces for delete using (owner_id = auth.uid());

-- Keep updated_at honest regardless of what the client sends.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists workspaces_touch_updated_at on public.workspaces;
create trigger workspaces_touch_updated_at
  before update on public.workspaces
  for each row execute function public.touch_updated_at();

-- ── profile auto-creation ────────────────────────────────────────────────────
-- Runs as definer so it can write to profiles during signup, before the new
-- user has a session. Username is seeded from OAuth metadata or the email
-- local-part, then de-duplicated with a numeric suffix.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_name text;
  candidate text;
  suffix    int := 0;
begin
  base_name := coalesce(
    new.raw_user_meta_data ->> 'user_name',
    new.raw_user_meta_data ->> 'preferred_username',
    split_part(coalesce(new.email, 'user'), '@', 1)
  );
  base_name := nullif(regexp_replace(lower(base_name), '[^a-z0-9_-]', '', 'g'), '');
  base_name := coalesce(base_name, 'user');

  candidate := base_name;
  while exists (select 1 from public.profiles where username = candidate) loop
    suffix := suffix + 1;
    candidate := base_name || suffix::text;
  end loop;

  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    candidate,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', candidate),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
