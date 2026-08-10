-- Faira Phase 2 Supabase schema
-- Apply this file in Supabase SQL Editor. It is intentionally rerunnable.

create extension if not exists pgcrypto;

do $$
begin
  create type public.scenario_type as enum ('travel', 'dining', 'rent', 'couple', 'team');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.group_theme as enum ('aurora', 'peach', 'onyx');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.expense_category as enum (
    'food',
    'transport',
    'stay',
    'tickets',
    'shopping',
    'entertainment',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Faira 用户',
  avatar_url text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 60),
  scenario_type public.scenario_type not null default 'travel',
  currency text not null default 'CNY' check (currency = upper(currency) and char_length(currency) between 3 and 8),
  theme public.group_theme not null default 'aurora',
  note text check (note is null or char_length(note) <= 240),
  share_token text not null unique default encode(gen_random_bytes(8), 'hex'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 24),
  avatar_color text not null default '#4F46E5',
  avatar_url text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, name)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0 and char_length(title) <= 80),
  amount_cents integer not null check (amount_cents > 0),
  category public.expense_category not null default 'other',
  paid_by_member_id uuid not null references public.members(id) on delete restrict,
  date date not null default current_date,
  note text check (note is null or char_length(note) <= 240),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expense_participants (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  share_amount_cents integer not null check (share_amount_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (expense_id, member_id)
);

create index if not exists groups_owner_user_id_idx on public.groups(owner_user_id);
create index if not exists members_group_id_idx on public.members(group_id);
create index if not exists expenses_group_id_date_idx on public.expenses(group_id, date desc);
create index if not exists expense_participants_expense_id_idx on public.expense_participants(expense_id);
create index if not exists expense_participants_member_id_idx on public.expense_participants(member_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists groups_set_updated_at on public.groups;
create trigger groups_set_updated_at
before update on public.groups
for each row execute function public.set_updated_at();

drop trigger if exists members_set_updated_at on public.members;
create trigger members_set_updated_at
before update on public.members
for each row execute function public.set_updated_at();

drop trigger if exists expenses_set_updated_at on public.expenses;
create trigger expenses_set_updated_at
before update on public.expenses
for each row execute function public.set_updated_at();

drop trigger if exists expense_participants_set_updated_at on public.expense_participants;
create trigger expense_participants_set_updated_at
before update on public.expense_participants
for each row execute function public.set_updated_at();

create or replace function public.create_group_with_members(
  p_name text,
  p_scenario_type public.scenario_type,
  p_currency text default 'CNY',
  p_theme public.group_theme default 'aurora',
  p_note text default null,
  p_members jsonb default '[]'::jsonb
)
returns table (group_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  new_group_id uuid;
  normalized_currency text := upper(trim(coalesce(p_currency, 'CNY')));
begin
  if char_length(trim(coalesce(p_name, ''))) = 0 then
    raise exception 'Group name is required';
  end if;

  if normalized_currency <> 'CNY' then
    raise exception 'MVP only supports CNY';
  end if;

  if jsonb_typeof(p_members) <> 'array' then
    raise exception 'Members must be an array';
  end if;

  if (
    select count(*)
    from jsonb_to_recordset(p_members) as member_input(name text, avatar_color text, avatar_url text)
    where char_length(trim(coalesce(member_input.name, ''))) > 0
  ) < 2 then
    raise exception 'At least two members are required';
  end if;

  insert into public.groups (owner_user_id, name, scenario_type, currency, theme, note)
  values (auth.uid(), trim(p_name), p_scenario_type, normalized_currency, p_theme, nullif(trim(coalesce(p_note, '')), ''))
  returning id into new_group_id;

  insert into public.members (group_id, name, avatar_color, avatar_url, display_order)
  select
    new_group_id,
    trim(member_input.name),
    coalesce(nullif(member_input.avatar_color, ''), '#4F46E5'),
    nullif(member_input.avatar_url, ''),
    row_number() over () - 1
  from jsonb_to_recordset(p_members) as member_input(name text, avatar_color text, avatar_url text)
  where char_length(trim(coalesce(member_input.name, ''))) > 0;

  return query select new_group_id;
end;
$$;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_participants enable row level security;

drop policy if exists "profiles_mvp_read_all" on public.profiles;
create policy "profiles_mvp_read_all" on public.profiles for select using (true);

drop policy if exists "profiles_mvp_write_all" on public.profiles;
create policy "profiles_mvp_write_all" on public.profiles for all using (true) with check (true);

drop policy if exists "groups_mvp_read_all" on public.groups;
create policy "groups_mvp_read_all" on public.groups for select using (true);

drop policy if exists "groups_mvp_write_all" on public.groups;
create policy "groups_mvp_write_all" on public.groups for all using (true) with check (true);

drop policy if exists "members_mvp_read_all" on public.members;
create policy "members_mvp_read_all" on public.members for select using (true);

drop policy if exists "members_mvp_write_all" on public.members;
create policy "members_mvp_write_all" on public.members for all using (true) with check (true);

drop policy if exists "expenses_mvp_read_all" on public.expenses;
create policy "expenses_mvp_read_all" on public.expenses for select using (true);

drop policy if exists "expenses_mvp_write_all" on public.expenses;
create policy "expenses_mvp_write_all" on public.expenses for all using (true) with check (true);

drop policy if exists "expense_participants_mvp_read_all" on public.expense_participants;
create policy "expense_participants_mvp_read_all" on public.expense_participants for select using (true);

drop policy if exists "expense_participants_mvp_write_all" on public.expense_participants;
create policy "expense_participants_mvp_write_all" on public.expense_participants for all using (true) with check (true);

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;


create or replace function public.create_expense_with_participants(
  p_group_id uuid,
  p_title text,
  p_amount_cents integer,
  p_category public.expense_category default 'other',
  p_paid_by_member_id uuid default null,
  p_date date default current_date,
  p_note text default null,
  p_participants jsonb default '[]'::jsonb
)
returns table (expense_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  new_expense_id uuid;
  participant_count integer;
  participant_sum integer;
begin
  if not exists (select 1 from public.groups where id = p_group_id) then
    raise exception 'Group does not exist';
  end if;

  if char_length(trim(coalesce(p_title, ''))) = 0 then
    raise exception 'Expense title is required';
  end if;

  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'Amount must be positive';
  end if;

  if not exists (
    select 1 from public.members
    where id = p_paid_by_member_id and group_id = p_group_id
  ) then
    raise exception 'Payer must belong to the group';
  end if;

  if jsonb_typeof(p_participants) <> 'array' then
    raise exception 'Participants must be an array';
  end if;

  select count(*), coalesce(sum(participant_input.share_amount_cents), 0)
  into participant_count, participant_sum
  from jsonb_to_recordset(p_participants) as participant_input(member_id uuid, share_amount_cents integer);

  if participant_count < 1 then
    raise exception 'At least one participant is required';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_participants) as participant_input(member_id uuid, share_amount_cents integer)
    left join public.members on members.id = participant_input.member_id and members.group_id = p_group_id
    where members.id is null or participant_input.share_amount_cents < 0
  ) then
    raise exception 'Participants must belong to the group';
  end if;

  if participant_sum <> p_amount_cents then
    raise exception 'Participant shares must equal expense amount';
  end if;

  insert into public.expenses (group_id, title, amount_cents, category, paid_by_member_id, date, note)
  values (p_group_id, trim(p_title), p_amount_cents, p_category, p_paid_by_member_id, p_date, nullif(trim(coalesce(p_note, '')), ''))
  returning id into new_expense_id;

  insert into public.expense_participants (expense_id, member_id, share_amount_cents)
  select new_expense_id, participant_input.member_id, participant_input.share_amount_cents
  from jsonb_to_recordset(p_participants) as participant_input(member_id uuid, share_amount_cents integer);

  update public.groups set updated_at = now() where id = p_group_id;

  return query select new_expense_id;
end;
$$;

grant execute on function public.create_group_with_members(text, public.scenario_type, text, public.group_theme, text, jsonb) to anon, authenticated;
grant execute on function public.create_expense_with_participants(uuid, text, integer, public.expense_category, uuid, date, text, jsonb) to anon, authenticated;

-- Note: MVP policies intentionally allow broad access for fast unauthenticated testing.
-- Tighten RLS to owner/share-token based policies before commercial launch.
