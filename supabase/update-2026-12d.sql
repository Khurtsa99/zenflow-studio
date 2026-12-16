-- Багшаар бүртгүүлэх хүсэлт + admin батлах + багш өөрийн анги нээх
create table if not exists public.trainer_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  specialty text,
  experience_years int not null default 0 check (experience_years >= 0),
  phone text,
  bio text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.trainer_requests enable row level security;

drop policy if exists tr_select on public.trainer_requests;
create policy tr_select on public.trainer_requests for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists tr_insert on public.trainer_requests;
create policy tr_insert on public.trainer_requests for insert with check (user_id = auth.uid() and status = 'pending');
drop policy if exists tr_update_own on public.trainer_requests;
create policy tr_update_own on public.trainer_requests for update
  using (user_id = auth.uid() and status = 'pending') with check (user_id = auth.uid() and status = 'pending');
drop policy if exists tr_admin on public.trainer_requests;
create policy tr_admin on public.trainer_requests for all using (public.is_admin()) with check (public.is_admin());

-- Бүртгүүлэх үед "багш болно" гэж сонгосон бол хүсэлт автоматаар үүснэ
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  if coalesce(new.raw_user_meta_data->>'want_trainer', '') = 'true' then
    insert into public.trainer_requests (user_id, specialty, experience_years, phone, bio)
    values (new.id,
            nullif(new.raw_user_meta_data->>'specialty', ''),
            coalesce(nullif(new.raw_user_meta_data->>'experience_years', '')::int, 0),
            nullif(new.raw_user_meta_data->>'phone', ''),
            nullif(new.raw_user_meta_data->>'bio', ''));
  end if;
  return new;
end;
$$;

-- Admin батлах
create or replace function public.approve_trainer_request(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare r record; p record; tid bigint;
begin
  if not public.is_admin() then raise exception 'Зөвхөн админ'; end if;
  select * into r from public.trainer_requests where id = p_id for update;
  if not found then raise exception 'Хүсэлт олдсонгүй'; end if;
  select * into p from public.profiles where id = r.user_id;
  select id into tid from public.trainers where user_id = r.user_id;
  if tid is null then
    insert into public.trainers (name, bio, specialty, title, experience_years, email, user_id)
    values (coalesce(nullif(p.full_name, ''), p.email), r.bio, r.specialty, r.specialty, r.experience_years, p.email, r.user_id);
  end if;
  update public.profiles set role = 'trainer' where id = r.user_id and role = 'member';
  update public.trainer_requests set status = 'approved', reviewed_at = now() where id = p_id;
end;
$$;

create or replace function public.reject_trainer_request(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Зөвхөн админ'; end if;
  update public.trainer_requests set status = 'rejected', reviewed_at = now() where id = p_id;
end;
$$;

-- Багш зөвхөн өөрийн ангийг нээж, засаж, (захиалгагүй бол) устгана
drop policy if exists classes_trainer_insert on public.classes;
create policy classes_trainer_insert on public.classes for insert
  with check (public.is_trainer() and trainer_id = public.my_trainer_id() and starts_at > now());
drop policy if exists classes_trainer_update on public.classes;
create policy classes_trainer_update on public.classes for update
  using (public.is_trainer() and trainer_id = public.my_trainer_id())
  with check (public.is_trainer() and trainer_id = public.my_trainer_id());
drop policy if exists classes_trainer_delete on public.classes;
create policy classes_trainer_delete on public.classes for delete
  using (public.is_trainer() and trainer_id = public.my_trainer_id() and booked_count = 0);

-- Багш өөрийн танилцуулгыг засна
drop policy if exists trainers_self_update on public.trainers;
create policy trainers_self_update on public.trainers for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
