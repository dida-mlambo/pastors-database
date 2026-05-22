-- Default pastor directory (safe to re-run — skips existing names)

insert into public.pastors (title, first_name, last_name, position, is_active)
select v.title, v.first_name, v.last_name, v.position, true
from (
  values
    ('Rev.', 'Gift', 'Mangwana', 'Pastor'),
    ('Rev.', 'Phillip', 'Bhunu', 'Pastor'),
    ('Rev.', 'Kelvin', 'Mulambo', 'Pastor'),
    ('Rev.', 'Shame', 'Misi', 'Pastor'),
    ('Rev.', 'Tsungayi', 'Chinyama', 'Pastor'),
    ('Rev.', 'Simbarashe', 'Chikosi', 'Pastor')
) as v(title, first_name, last_name, position)
where not exists (
  select 1
  from public.pastors p
  where lower(trim(p.first_name)) = lower(trim(v.first_name))
    and lower(trim(p.last_name)) = lower(trim(v.last_name))
);
