-- Adopt Me: public listing data only; no adopter or medical records belong here.
create table public.adopt_me_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.adopt_me_admins enable row level security;
revoke all on public.adopt_me_admins from anon, authenticated;
grant select on public.adopt_me_admins to authenticated;
create policy "admins can verify their membership" on public.adopt_me_admins
  for select to authenticated using (user_id = (select auth.uid()));

create table public.adopt_me_pets (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  species text not null check (species in ('Dog', 'Cat', 'Other')),
  breed text not null check (char_length(trim(breed)) between 1 and 120),
  age text not null check (char_length(trim(age)) between 1 and 60),
  city text not null check (char_length(trim(city)) between 1 and 100),
  state text not null check (state in ('AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC')),
  description text not null default '' check (char_length(description) <= 2000),
  image_url text check (image_url is null or (char_length(image_url) <= 2048 and image_url ~ '^https://[^[:space:]]+$')),
  status text not null default 'draft' check (status in ('draft','available','on_hold','adopted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.adopt_me_pets enable row level security;
revoke all on public.adopt_me_pets from anon, authenticated;
grant select on public.adopt_me_pets to anon, authenticated;
grant insert, update, delete on public.adopt_me_pets to authenticated;
create policy "public can view available pets" on public.adopt_me_pets for select to anon, authenticated using (status = 'available');
create policy "admins can view all pets" on public.adopt_me_pets for select to authenticated using (exists (select 1 from public.adopt_me_admins where user_id = (select auth.uid())));
create policy "admins can insert pets" on public.adopt_me_pets for insert to authenticated with check (exists (select 1 from public.adopt_me_admins where user_id = (select auth.uid())));
create policy "admins can update pets" on public.adopt_me_pets for update to authenticated using (exists (select 1 from public.adopt_me_admins where user_id = (select auth.uid()))) with check (exists (select 1 from public.adopt_me_admins where user_id = (select auth.uid())));
create policy "admins can delete pets" on public.adopt_me_pets for delete to authenticated using (exists (select 1 from public.adopt_me_admins where user_id = (select auth.uid())));
create function public.adopt_me_touch_pet() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger adopt_me_pet_updated before update on public.adopt_me_pets for each row execute function public.adopt_me_touch_pet();
