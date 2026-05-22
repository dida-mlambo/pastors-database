-- First signup becomes super_admin so they can manage pastor portals
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  assigned_role public.app_role;
begin
  if (select count(*) from public.profiles) = 0 then
    assigned_role := 'super_admin';
  else
    assigned_role := coalesce(
      (new.raw_user_meta_data->>'role')::public.app_role,
      'viewer'
    );
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    assigned_role
  );
  return new;
end;
$$;

-- Promote lone existing accounts (e.g. already signed up as viewer)
update public.profiles
set role = 'super_admin'
where (select count(*) from public.profiles) = 1
  and role = 'viewer';
