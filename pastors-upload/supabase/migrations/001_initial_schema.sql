-- Pastors & Family Management System — initial schema
-- Run via: supabase db push (or paste in Supabase SQL editor)

-- Extensions
create extension if not exists "pgcrypto";

-- Enums
create type public.app_role as enum ('super_admin', 'admin', 'secretary', 'viewer');
create type public.relationship_type as enum (
  'spouse', 'child', 'parent', 'sibling', 'dependent', 'other'
);
create type public.reminder_type as enum (
  'passport_expiry',
  'birthday',
  'anniversary',
  'travel_preparation',
  'visa_expiry',
  'custom'
);
create type public.reminder_channel as enum ('email', 'sms', 'both');
create type public.reminder_status as enum ('pending', 'sent', 'failed', 'skipped');
create type public.travel_status as enum ('planned', 'confirmed', 'in_progress', 'completed', 'cancelled');

-- Profiles (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role public.app_role not null default 'viewer',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Church / org settings (single-tenant; extend for multi-church later)
create table public.church_settings (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Church',
  timezone text not null default 'UTC',
  default_reminder_days int[] not null default '{90,60,30,14,7}',
  travel_prep_days_before int not null default 14,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.church_settings (name) values ('My Church');

-- Pastors
create table public.pastors (
  id uuid primary key default gen_random_uuid(),
  title text,
  first_name text not null,
  last_name text not null,
  preferred_name text,
  email text,
  phone text,
  date_of_birth date,
  wedding_anniversary date,
  ordination_date date,
  district text,
  position text,
  photo_url text,
  notes text,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pastors_name_idx on public.pastors (last_name, first_name);
create index pastors_active_idx on public.pastors (is_active) where is_active = true;

-- Family members
create table public.family_members (
  id uuid primary key default gen_random_uuid(),
  pastor_id uuid not null references public.pastors (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  relationship public.relationship_type not null default 'other',
  date_of_birth date,
  email text,
  phone text,
  is_dependent boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index family_members_pastor_idx on public.family_members (pastor_id);

-- Passports (sensitive — number stored encrypted at app layer or use pgp_sym_encrypt)
create table public.passports (
  id uuid primary key default gen_random_uuid(),
  owner_type text not null check (owner_type in ('pastor', 'family_member')),
  pastor_id uuid references public.pastors (id) on delete cascade,
  family_member_id uuid references public.family_members (id) on delete cascade,
  country_code char(2) not null,
  passport_number_encrypted text not null,
  passport_number_last4 text,
  issue_date date,
  expiry_date date not null,
  issuing_authority text,
  nationality text,
  visa_type text,
  visa_expiry_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint passport_owner_check check (
    (owner_type = 'pastor' and pastor_id is not null and family_member_id is null)
    or (owner_type = 'family_member' and family_member_id is not null)
  )
);

create index passports_expiry_idx on public.passports (expiry_date);
create index passports_pastor_idx on public.passports (pastor_id);

-- Travel plans
create table public.travel_plans (
  id uuid primary key default gen_random_uuid(),
  pastor_id uuid not null references public.pastors (id) on delete cascade,
  destination text not null,
  purpose text,
  departure_date date not null,
  return_date date,
  status public.travel_status not null default 'planned',
  needs_visa boolean not null default false,
  accommodation_notes text,
  emergency_contact text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index travel_plans_departure_idx on public.travel_plans (departure_date);

-- Per-type reminder preferences (org defaults + overrides)
create table public.reminder_settings (
  id uuid primary key default gen_random_uuid(),
  reminder_type public.reminder_type not null unique,
  days_before int[] not null,
  channel public.reminder_channel not null default 'email',
  is_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.reminder_settings (reminder_type, days_before, channel) values
  ('passport_expiry', '{180,90,60,30,14,7}', 'email'),
  ('birthday', '{7,1}', 'email'),
  ('anniversary', '{7,1}', 'email'),
  ('travel_preparation', '{30,14,7}', 'both'),
  ('visa_expiry', '{90,30,14}', 'email');

-- Reminder delivery log
create table public.reminder_logs (
  id uuid primary key default gen_random_uuid(),
  reminder_type public.reminder_type not null,
  entity_type text not null,
  entity_id uuid not null,
  pastor_id uuid references public.pastors (id) on delete set null,
  recipient_email text,
  recipient_phone text,
  subject text not null,
  body text not null,
  channel public.reminder_channel not null,
  status public.reminder_status not null default 'pending',
  scheduled_for date not null,
  sent_at timestamptz,
  error_message text,
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

create index reminder_logs_scheduled_idx on public.reminder_logs (scheduled_for, status);

-- Audit trail
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  action text not null,
  table_name text not null,
  record_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index audit_logs_table_idx on public.audit_logs (table_name, record_id);

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger pastors_updated_at before update on public.pastors
  for each row execute function public.set_updated_at();
create trigger family_members_updated_at before update on public.family_members
  for each row execute function public.set_updated_at();
create trigger passports_updated_at before update on public.passports
  for each row execute function public.set_updated_at();
create trigger travel_plans_updated_at before update on public.travel_plans
  for each row execute function public.set_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::public.app_role, 'viewer')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Audit helper
create or replace function public.log_audit(
  p_action text,
  p_table_name text,
  p_record_id uuid,
  p_old_data jsonb default null,
  p_new_data jsonb default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_logs (user_id, action, table_name, record_id, old_data, new_data)
  values (auth.uid(), p_action, p_table_name, p_record_id, p_old_data, p_new_data);
end;
$$;

-- Role helpers for RLS
create or replace function public.current_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.has_role(allowed public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_role() = any(allowed);
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.church_settings enable row level security;
alter table public.pastors enable row level security;
alter table public.family_members enable row level security;
alter table public.passports enable row level security;
alter table public.travel_plans enable row level security;
alter table public.reminder_settings enable row level security;
alter table public.reminder_logs enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: users see own; admins see all
create policy "profiles_select_own" on public.profiles for select
  using (id = auth.uid() or public.has_role(array['super_admin','admin']::public.app_role[]));
create policy "profiles_update_own" on public.profiles for update
  using (id = auth.uid() or public.has_role(array['super_admin','admin']::public.app_role[]));

-- Church settings: read all authenticated; write admins
create policy "church_settings_select" on public.church_settings for select to authenticated using (true);
create policy "church_settings_update" on public.church_settings for update to authenticated
  using (public.has_role(array['super_admin','admin']::public.app_role[]));

-- Pastors
create policy "pastors_select" on public.pastors for select to authenticated using (true);
create policy "pastors_insert" on public.pastors for insert to authenticated
  with check (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));
create policy "pastors_update" on public.pastors for update to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));
create policy "pastors_delete" on public.pastors for delete to authenticated
  using (public.has_role(array['super_admin','admin']::public.app_role[]));

-- Family
create policy "family_select" on public.family_members for select to authenticated using (true);
create policy "family_write" on public.family_members for all to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));

-- Passports: stricter — admins & secretaries only (not viewers)
create policy "passports_select" on public.passports for select to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));
create policy "passports_write" on public.passports for all to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));

-- Travel
create policy "travel_select" on public.travel_plans for select to authenticated using (true);
create policy "travel_write" on public.travel_plans for all to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));

-- Reminders
create policy "reminder_settings_select" on public.reminder_settings for select to authenticated using (true);
create policy "reminder_settings_update" on public.reminder_settings for update to authenticated
  using (public.has_role(array['super_admin','admin']::public.app_role[]));
create policy "reminder_logs_select" on public.reminder_logs for select to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));

-- Audit: admins only
create policy "audit_select" on public.audit_logs for select to authenticated
  using (public.has_role(array['super_admin','admin']::public.app_role[]));

-- Upcoming events view (for dashboard)
create or replace view public.upcoming_events as
select
  'birthday'::text as event_type,
  p.id as pastor_id,
  null::uuid as family_member_id,
  p.first_name || ' ' || p.last_name as person_name,
  make_date(
    extract(year from current_date)::int,
    extract(month from p.date_of_birth)::int,
    extract(day from p.date_of_birth)::int
  ) as event_date
from public.pastors p
where p.is_active and p.date_of_birth is not null
union all
select
  'birthday',
  fm.pastor_id,
  fm.id,
  fm.first_name || ' ' || fm.last_name,
  make_date(
    extract(year from current_date)::int,
    extract(month from fm.date_of_birth)::int,
    extract(day from fm.date_of_birth)::int
  )
from public.family_members fm
where fm.date_of_birth is not null
union all
select
  'anniversary',
  p.id,
  null,
  p.first_name || ' ' || p.last_name,
  make_date(
    extract(year from current_date)::int,
    extract(month from p.wedding_anniversary)::int,
    extract(day from p.wedding_anniversary)::int
  )
from public.pastors p
where p.is_active and p.wedding_anniversary is not null
union all
select
  'passport_expiry',
  coalesce(pp.pastor_id, fm.pastor_id),
  pp.family_member_id,
  case when pp.owner_type = 'pastor' then pr.first_name || ' ' || pr.last_name
       else fm.first_name || ' ' || fm.last_name end,
  pp.expiry_date
from public.passports pp
left join public.pastors pr on pp.pastor_id = pr.id
left join public.family_members fm on pp.family_member_id = fm.id
where pp.expiry_date >= current_date;

grant select on public.upcoming_events to authenticated;
