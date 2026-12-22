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
