create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  selected_companion text not null default 'REMORA',
  locale text not null default 'en-US',
  timezone text not null default 'UTC',
  theme text not null default 'system',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  voice_provider text,
  voice_id text,
  speaking_style text not null default 'friendly',
  speech_rate real not null default 0.95,
  default_delivery_mode text not null default 'speak',
  quiet_hours jsonb not null default '{}'::jsonb,
  unanswered_timeout_minutes integer not null default 10,
  unanswered_policy text not null default 'auto_handle',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reminders (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  spoken_text text not null,
  notes text,
  category text,
  timezone text not null,
  recurrence_rule jsonb not null default '{}'::jsonb,
  scheduled_at timestamptz not null,
  is_enabled boolean not null default true,
  delivery_mode text not null default 'speak',
  status text not null default 'scheduled',
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.reminders enable row level security;

create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage own preferences" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own reminders" on public.reminders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists reminders_user_scheduled_idx on public.reminders(user_id, scheduled_at);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  category text not null,
  message text not null,
  app_version text not null,
  platform text not null,
  diagnostics_consent boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;

create policy "Users create own feedback" on public.feedback
  for insert with check (auth.uid() = user_id);
create policy "Users read own feedback" on public.feedback
  for select using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.reminder_occurrences (
  id uuid primary key default gen_random_uuid(),
  reminder_id uuid not null references public.reminders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  scheduled_at timestamptz not null,
  status text not null default 'scheduled',
  acknowledged_at timestamptz,
  completed_at timestamptz,
  snoozed_until timestamptz,
  auto_handled_at timestamptz,
  delivery_attempts integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reminder_occurrences enable row level security;
create policy "Users manage own reminder occurrences" on public.reminder_occurrences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists occurrences_user_scheduled_idx
  on public.reminder_occurrences(user_id, scheduled_at);
