-- Fruit wines and ciders: a wine colour of their own, and varietals that can
-- be fruit rather than grapes.
alter type wine_colour add value 'fruit';

alter table varietals
  add column kind text not null default 'grape' check (kind in ('grape', 'fruit'));

-- get_or_create_varietal gains the kind for names it has to create.
drop function get_or_create_varietal (text);

create function get_or_create_varietal(p_name text, p_kind text default 'grape')
returns varietals
language plpgsql
security invoker
set search_path = public
as $$
declare
  v varietals;
begin
  if length(trim(p_name)) = 0 then
    raise exception 'varietal name must not be empty';
  end if;

  insert into varietals (name, kind, created_by)
  values (trim(p_name), p_kind, auth.uid())
  on conflict (lower(name)) do nothing;

  select * into strict v
  from varietals
  where lower(name) = lower(trim(p_name));

  return v;
end;
$$;

revoke execute on function get_or_create_varietal (text, text) from anon;

-- Common cider and fruit-wine fruits.
insert into varietals (name, kind)
values
  ('Apple', 'fruit'),
  ('Pear', 'fruit'),
  ('Quince', 'fruit'),
  ('Cherry', 'fruit'),
  ('Plum', 'fruit'),
  ('Peach', 'fruit'),
  ('Apricot', 'fruit'),
  ('Blackberry', 'fruit'),
  ('Raspberry', 'fruit'),
  ('Strawberry', 'fruit'),
  ('Blackcurrant', 'fruit'),
  ('Blueberry', 'fruit'),
  ('Cranberry', 'fruit'),
  ('Elderberry', 'fruit'),
  ('Rhubarb', 'fruit')
on conflict (lower(name)) do nothing;
