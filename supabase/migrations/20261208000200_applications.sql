-- Private adopter inquiries: only MFA-authenticated authorized admins may read or update.
-- Public clients cannot insert directly; submission is via the gated server endpoint.
create table public.adopt_me_applications (
 id uuid primary key default gen_random_uuid(),
 pet_id uuid references public.adopt_me_pets(id) on delete set null,
 pet_name text not null,
 name text not null check (char_length(trim(name)) between 2 and 100),
 email text not null check (char_length(email) between 3 and 254),
 phone text check (phone is null or char_length(phone) <= 30),
 city text not null check (char_length(trim(city)) between 1 and 100),
 state text not null check (state in ('AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC')),
 message text not null default '' check (char_length(message) <= 2000),
 privacy_url text not null check (privacy_url ~ '^https://[^[:space:]]+$' and char_length(privacy_url) <= 2048),
 consent_at timestamptz not null default now(),
 status text not null default 'new' check (status in ('new','in_review','contacted','approved','declined','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.adopt_me_applications enable row level security;
revoke all on public.adopt_me_applications from anon, authenticated;
grant select on public.adopt_me_applications to authenticated;
grant update (status) on public.adopt_me_applications to authenticated;
create policy "mfa admins view applications" on public.adopt_me_applications for select to authenticated using ((select auth.jwt()->>'aal') = 'aal2' and exists (select 1 from public.adopt_me_admins where user_id = (select auth.uid())));
create policy "mfa admins update applications" on public.adopt_me_applications for update to authenticated using ((select auth.jwt()->>'aal') = 'aal2' and exists (select 1 from public.adopt_me_admins where user_id = (select auth.uid()))) with check ((select auth.jwt()->>'aal') = 'aal2' and exists (select 1 from public.adopt_me_admins where user_id = (select auth.uid())));
create trigger adopt_me_application_updated before update on public.adopt_me_applications for each row execute function public.adopt_me_touch_pet();
create function public.adopt_me_submit_application(p_pet_id uuid, p_name text, p_email text, p_phone text, p_city text, p_state text, p_message text, p_privacy_url text) returns void
language plpgsql security definer set search_path = '' as $$
declare selected_name text;
begin
 select name into selected_name from public.adopt_me_pets where id = p_pet_id and status = 'available' for update;
 if selected_name is null then raise exception 'pet unavailable'; end if;
 insert into public.adopt_me_applications(pet_id,pet_name,name,email,phone,city,state,message,privacy_url) values (p_pet_id,selected_name,p_name,p_email,p_phone,p_city,p_state,p_message,p_privacy_url);
end; $$;
revoke all on function public.adopt_me_submit_application(uuid,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.adopt_me_submit_application(uuid,text,text,text,text,text,text,text) to service_role;
