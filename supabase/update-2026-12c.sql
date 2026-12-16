-- ZenFlow: дасгалжуулагчийн эрх, профайл, арга хэмжээ, клубын түүх (дахин ажиллуулахад аюулгүй)

-- 1) Эрхийн төрөл: member | trainer | admin
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('member','trainer','admin'));

alter table public.trainers
  add column if not exists title text,
  add column if not exists experience_years int,
  add column if not exists email text,
  add column if not exists certifications text,
  add column if not exists user_id uuid unique references public.profiles(id) on delete set null;

create or replace function public.is_trainer()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'trainer');
$$;
create or replace function public.my_trainer_id()
returns bigint language sql security definer set search_path = public stable as $$
  select id from public.trainers where user_id = auth.uid() limit 1;
$$;

-- Багш зөвхөн өөрийн ангийн захиалга, оролцогчийн нэрийг харна
drop policy if exists "bookings_trainer_select" on public.bookings;
create policy "bookings_trainer_select" on public.bookings for select using (
  exists (select 1 from public.classes c where c.id = bookings.class_id and c.trainer_id = public.my_trainer_id())
);
drop policy if exists "profiles_trainer_select" on public.profiles;
create policy "profiles_trainer_select" on public.profiles for select using (
  public.is_trainer() and exists (
    select 1 from public.bookings b join public.classes c on c.id = b.class_id
    where b.user_id = profiles.id and c.trainer_id = public.my_trainer_id())
);

-- Ирц бүртгэх: админ эсвэл тухайн ангийн багш
create or replace function public.check_in(p_qr uuid)
returns json language plpgsql security definer set search_path = public as $$
declare b record;
begin
  select bk.id, bk.status, pr.full_name, ct.name as class_name, c.starts_at, c.trainer_id into b
  from public.bookings bk
  join public.profiles pr on pr.id = bk.user_id
  join public.classes c on c.id = bk.class_id
  join public.class_types ct on ct.id = c.class_type_id
  where bk.qr_code = p_qr;

  if not found then raise exception 'QR код олдсонгүй'; end if;
  if not (public.is_admin() or (public.is_trainer() and b.trainer_id = public.my_trainer_id())) then
    raise exception 'Эрх хүрэхгүй байна';
  end if;
  if b.status = 'cancelled' then raise exception 'Энэ захиалга цуцлагдсан байна'; end if;
  if b.status = 'attended' then raise exception 'Ирц аль хэдийн бүртгэгдсэн байна'; end if;

  update public.bookings set status = 'attended' where id = b.id;
  return json_build_object('full_name', b.full_name, 'class_name', b.class_name, 'starts_at', b.starts_at);
end;
$$;

-- 2) Арга хэмжээ, клубын түүх
create table if not exists public.events (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null default 'Арга хэмжээ',
  description text,
  location text,
  event_date date not null,
  cover_url text,
  gallery text,
  created_at timestamptz not null default now()
);
create table if not exists public.club_milestones (
  id bigint generated always as identity primary key,
  year int not null,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;
alter table public.club_milestones enable row level security;
drop policy if exists "events_public_read" on public.events;
create policy "events_public_read" on public.events for select using (true);
drop policy if exists "events_admin_write" on public.events;
create policy "events_admin_write" on public.events for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "milestones_public_read" on public.club_milestones;
create policy "milestones_public_read" on public.club_milestones for select using (true);
drop policy if exists "milestones_admin_write" on public.club_milestones;
create policy "milestones_admin_write" on public.club_milestones for all using (public.is_admin()) with check (public.is_admin());

-- 3) Дасгалжуулагчдын мэдээлэл
update public.trainers t set title = v.title, experience_years = v.yrs, email = v.email, certifications = v.certs,
  bio = coalesce(v.bio, t.bio)
from (values
 ('Номин','Ахлах дасгалжуулагч',9,'nomin@zenflow.mn',E'2015 | Pilates Mat Level 2\n2018 | Mobility Specialist\n2021 | Йогийн багш, 500 цаг','Pilates, мобилити болон нуруу хүзүүний эмчилгээний дасгалд мэргэшсэн. Хүн бүрийн биеийн онцлогт тохируулсан хөтөлбөр боловсруулдаг.'),
 ('Сарнай','Йогийн ахлах багш',11,'sarnai@zenflow.mn',E'2013 | RYT-200 Yoga Alliance\n2016 | RYT-500\n2020 | Prenatal Yoga','Hatha, Vinyasa чиглэлийн 11 жилийн туршлагатай. Амьсгал, тэнцвэр, уян хатан байдалд онцгой анхаардаг.'),
 ('Энхжин','Бокс ба кардио дасгалжуулагч',7,'enkhjin@zenflow.mn',E'2017 | Бокс, 2-р зэрэг\n2019 | HIIT Coach\n2023 | First Aid & CPR','Бокс, HIIT, скакалк дасгалаар тэсвэр, хурдыг хөгжүүлнэ. Эхлэгчдэд ээлтэй, эрч хүчтэй хичээл удирддаг.'),
 ('Тэмүүлэн','Ахлах дасгалжуулагч · Hyrox',8,'temuulen@zenflow.mn',E'2016 | CrossFit Level 1\n2019 | CrossFit Level 2\n2025 | Hyrox Coach','2026 оны Hyrox марафоны бэлтгэлийг удирдсан. Өргөлт, гимнастикийн техникийг нарийн заадаг.'),
 ('Баатар','CrossFit дасгалжуулагч',10,'baatar@zenflow.mn',E'2014 | CrossFit Level 1\n2017 | Олимпийн өргөлт, Level 2\n2022 | CrossFit Level 2','Infinity болон Snatch ангийн багш. Олимпийн өргөлтийн техникт мэргэшсэн.'),
 ('Ганболд','Функциональ фитнесийн багш',8,'ganbold@zenflow.mn',E'2017 | CrossFit Level 1\n2021 | Hyrox Coach\n2024 | Strength & Conditioning','Beastmode, Mad Mamba ангийн багш. Тэсвэр, хүчийг хослуулсан өндөр эрчимтэй WOD зохиодог.'),
 ('Дөлгөөн','Гимнастикийн дасгалжуулагч',6,'dulguun@zenflow.mn',E'2018 | Gymnastics Coach\n2020 | CrossFit Level 1','Биеийн жингийн дасгал, гимнастик, нугалалтын техникийг заана.'),
 ('Хангай','Кардио, тэсвэрийн багш',5,'khangai@zenflow.mn',E'2019 | CrossFit Level 1\n2022 | Running Coach','Өглөөний бүлгийн дасгал, гүйлтийн тэсвэрийн бэлтгэл удирддаг.'),
 ('Оюунаа','HIIT ба CrossFit багш',6,'oyunaa@zenflow.mn',E'2018 | HIIT Coach\n2020 | CrossFit Level 1','Alpha Team ангийн багш. Хөдөлгөөний зөв техник, эрч хүчтэй уур амьсгал бүрдүүлдэг.'),
 ('Мөнхзул','Kettlebell дасгалжуулагч',4,'munkhzul@zenflow.mn',E'2021 | Kettlebell Instructor\n2023 | CrossFit Level 1','Foxtrot ангийн багш. Kettlebell-ээр бүх биеийн хүч, тэнцвэрийг хөгжүүлнэ.'),
 ('Анужин','Мобилити ба CrossFit багш',5,'anujin@zenflow.mn',E'2020 | Mobility Specialist\n2022 | CrossFit Level 1','Delta Team болон Power Yoga ангийн багш. Сэргэлт, үе мөчний эрүүл мэндэд анхаарна.'),
 ('Цэцэг','Pilates ба өргөлтийн багш',7,'tsetseg@zenflow.mn',E'2017 | Pilates Mat\n2020 | CrossFit Level 1','Kriss Cross ангийн багш. Өргөлт, тэнцвэр, уян хатан байдлыг хослуулдаг.')
) as v(name,title,yrs,email,certs,bio)
where t.name = v.name;

-- 4) Арга хэмжээ (жишээ өгөгдөл)
insert into public.events (title, category, description, location, event_date, cover_url, gallery)
select v.* from (values
 ('Hyrox Marathon 2026','Марафон','Төв талбай дээр зохион байгуулсан Hyrox маягийн марафон: 8 км гүйлт, 8 станцын функциональ дасгал. 300 гаруй оролцогч, ZenFlow-ийн бүх багууд оролцов.','Сүхбаатарын талбай','2026-09-12','https://images.unsplash.com/photo-1596727362302-b8d891c42ab8?auto=format&fit=crop&w=1200&q=75',E'https://images.unsplash.com/photo-1596727362302-b8d891c42ab8?auto=format&fit=crop&w=800&q=70\nhttps://images.unsplash.com/photo-1613937574892-25f441264a09?auto=format&fit=crop&w=800&q=70\nhttps://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=800&q=70\nhttps://images.unsplash.com/photo-1745790289741-12a211a8325d?auto=format&fit=crop&w=800&q=70'),
 ('ZenFlow Open Cup 2026','Тэмцээн','CrossFit багуудын хоорондын жилийн уралдаан. Infinity, Alpha, Bravo, Delta зэрэг 11 баг 3 төрлийн WOD-оор өрсөлдсөн.','СЭЗИС-ийн спорт заал','2026-05-23','https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=75',E'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=70\nhttps://images.unsplash.com/photo-1758875570600-8daf8d2f05f3?auto=format&fit=crop&w=800&q=70\nhttps://images.unsplash.com/photo-1517438322307-e67111335449?auto=format&fit=crop&w=800&q=70'),
 ('Нээлттэй йогийн өдөр','Өдөрлөг','Зуны туйлын өдрөөр байгальд зохион байгуулсан нийтийн йогийн хичээл. Хүн бүр үнэ төлбөргүй оролцов.','Тэрэлж','2026-06-21','https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=75',E'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=70\nhttps://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=70'),
 ('Зуны 10 км тэсвэрийн гүйлт','Марафон','Гишүүд болон найз нөхдийн нээлттэй гүйлт. Бүх түвшний оролцогчдод зориулсан 5 км, 10 км зайтай.','Улаанбаатар','2025-07-19','https://images.unsplash.com/photo-1613936360976-8f35cf0e5461?auto=format&fit=crop&w=1200&q=75',E'https://images.unsplash.com/photo-1613936360976-8f35cf0e5461?auto=format&fit=crop&w=800&q=70\nhttps://images.unsplash.com/photo-1590333748338-d629e4564ad9?auto=format&fit=crop&w=800&q=70'),
 ('Boxing Fit шоу тоглолт','Тэмцээн','Boxing Fit ангийн гишүүдийн анхны нээлттэй үзүүлбэр, найрсаг тоглолтууд.','ZenFlow Studio','2025-04-12','https://images.unsplash.com/photo-1517438322307-e67111335449?auto=format&fit=crop&w=1200&q=75',E'https://images.unsplash.com/photo-1517438322307-e67111335449?auto=format&fit=crop&w=800&q=70'),
 ('ZenFlow 5 жилийн ойн баяр','Баяр','Клубын 5 жилийн ойг гишүүд, багш нартайгаа хамт тэмдэглэж, шилдэг гишүүдийг шагнасан.','ZenFlow Studio','2024-03-16','https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=1200&q=75',E'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=800&q=70\nhttps://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=70')
) as v(title,category,description,location,event_date,cover_url,gallery)
where not exists (select 1 from public.events e where e.title = v.title);

insert into public.club_milestones (year, title, description)
select v.* from (values
 (2019,'ZenFlow үүсэв','Улаанбаатарт 3 багш, 1 заалтайгаар йога, Pilates-ийн студи нээгдэв.'),
 (2020,'Онлайн дасгал','Тусгаарлалтын үед онлайн хичээл эхлүүлж, гишүүдээ алдалгүй хадгалсан.'),
 (2021,'CrossFit багууд','Infinity, Alpha Team зэрэг анхны CrossFit багууд байгуулагдав.'),
 (2022,'Pilates & Mobility студи','Pilates reformer, мобилити заал шинээр нээгдэв.'),
 (2023,'Анхны Open Cup','Багуудын хоорондын жилийн тэмцээн анх зохион байгуулагдав.'),
 (2024,'5 жилийн ой','Гишүүдийн тоо 1000-д хүрч, Boxing Fit ба HIIT ангиуд нэмэгдэв.'),
 (2025,'Hyrox бэлтгэл','Hyrox Gym анги нээгдэж, гүйлт ба функциональ дасгалын шинэ хөтөлбөр эхэлсэн.'),
 (2026,'Hyrox Marathon ба онлайн систем','Төв талбай дээр Hyrox марафон зохион байгуулж, онлайн захиалга, QR ирцийн систем нэвтрүүлэв.')
) as v(year,title,description)
where not exists (select 1 from public.club_milestones m where m.year = v.year and m.title = v.title);

select (select count(*) from public.events) events,(select count(*) from public.club_milestones) milestones,(select count(*) from public.trainers where title is not null) trainers_filled;
