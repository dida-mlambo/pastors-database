-- Identity document copies (passport, ID, birth certificate) per pastor or family member

create type public.identity_document_type as enum (
  'passport_copy',
  'id_copy',
  'birth_certificate'
);

create table public.identity_documents (
  id uuid primary key default gen_random_uuid(),
  owner_type text not null check (owner_type in ('pastor', 'family_member')),
  pastor_id uuid not null references public.pastors (id) on delete cascade,
  family_member_id uuid references public.family_members (id) on delete cascade,
  document_type public.identity_document_type not null,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  file_size integer not null check (file_size > 0 and file_size <= 10485760),
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint identity_documents_owner_check check (
    (owner_type = 'pastor' and family_member_id is null)
    or (owner_type = 'family_member' and family_member_id is not null)
  ),
  constraint identity_documents_unique_per_person unique (
    owner_type,
    pastor_id,
    family_member_id,
    document_type
  )
);

create index identity_documents_pastor_idx on public.identity_documents (pastor_id);
create index identity_documents_family_idx on public.identity_documents (family_member_id);

create trigger identity_documents_updated_at before update on public.identity_documents
  for each row execute function public.set_updated_at();

alter table public.identity_documents enable row level security;

-- Same access as passports: secretaries+ can write; viewers cannot see copies (sensitive)
create policy "identity_documents_select" on public.identity_documents
  for select to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));

create policy "identity_documents_insert" on public.identity_documents
  for insert to authenticated
  with check (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));

create policy "identity_documents_update" on public.identity_documents
  for update to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));

create policy "identity_documents_delete" on public.identity_documents
  for delete to authenticated
  using (public.has_role(array['super_admin','admin','secretary']::public.app_role[]));

-- Storage bucket (private)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'identity-documents',
  'identity-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS: path prefix is pastor_id/
create or replace function public.can_manage_identity_storage()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(array['super_admin','admin','secretary']::public.app_role[]);
$$;

create policy "identity_storage_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'identity-documents'
    and public.can_manage_identity_storage()
  );

create policy "identity_storage_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'identity-documents'
    and public.can_manage_identity_storage()
  );

create policy "identity_storage_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'identity-documents'
    and public.can_manage_identity_storage()
  );

create policy "identity_storage_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'identity-documents'
    and public.can_manage_identity_storage()
  );

-- Dashboard: who is missing document copies
create or replace view public.document_completeness as
select
  'pastor'::text as owner_type,
  p.id as person_id,
  p.id as pastor_id,
  null::uuid as family_member_id,
  p.first_name || ' ' || p.last_name as person_name,
  p.is_active,
  exists (
    select 1 from public.identity_documents d
    where d.owner_type = 'pastor' and d.pastor_id = p.id and d.document_type = 'passport_copy'
  ) as has_passport_copy,
  exists (
    select 1 from public.identity_documents d
    where d.owner_type = 'pastor' and d.pastor_id = p.id and d.document_type = 'id_copy'
  ) as has_id_copy,
  exists (
    select 1 from public.identity_documents d
    where d.owner_type = 'pastor' and d.pastor_id = p.id and d.document_type = 'birth_certificate'
  ) as has_birth_certificate
from public.pastors p
where p.is_active
union all
select
  'family_member',
  fm.id,
  fm.pastor_id,
  fm.id,
  fm.first_name || ' ' || fm.last_name,
  true,
  exists (
    select 1 from public.identity_documents d
    where d.family_member_id = fm.id and d.document_type = 'passport_copy'
  ),
  exists (
    select 1 from public.identity_documents d
    where d.family_member_id = fm.id and d.document_type = 'id_copy'
  ),
  exists (
    select 1 from public.identity_documents d
    where d.family_member_id = fm.id and d.document_type = 'birth_certificate'
  )
from public.family_members fm;

grant select on public.document_completeness to authenticated;
