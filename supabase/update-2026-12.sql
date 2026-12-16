
-- =====================================================
-- ZenFlow · шинэчлэл (2026-12)
-- 1) Захиалгын шалгалтыг Улаанбаатарын цагаар зөв тооцох
-- 2) Шинэ төрлийн ангиуд (CrossFit, Boxing, Kettlebell, Mobility)
-- 3) Ирэх 14 хоногийн хуваарь (дахин ажиллуулахад давхардахгүй)
-- Supabase Dashboard -> SQL Editor дээр нэг удаа ажиллуулна.
-- =====================================================

-- ---------- 1. ЗАСВАР ----------
create or replace function public.bookings_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  c record;
  m record;
  used int;
begin
  -- ангийн мөрийг түгжиж, зэрэг захиалахад багтаамж давахаас сэргийлнэ
  select * into c from public.classes where id = new.class_id for update;

  if tg_op = 'UPDATE' then
    if new.status = 'cancelled' and old.status <> 'cancelled'
       and not public.is_admin() and c.starts_at <= now() then
      raise exception 'Эхэлсэн ангийг цуцлах боломжгүй';
    end if;
    -- зөвхөн цуцалсан захиалгыг дахин нээх үед доорх шалгалт хийгдэнэ
    if not (new.status = 'booked' and old.status = 'cancelled') then
      return new;
    end if;
  end if;

  if new.status <> 'booked' then
    return new;
  end if;

  if c.starts_at <= now() then
    raise exception 'Энэ анги эхэлсэн байна';
  end if;

  if c.booked_count >= c.capacity then
    raise exception 'Энэ анги дүүрсэн байна';
  end if;

  if not public.is_admin() then
    select ms.id, ms.start_date, ms.end_date, p.class_limit into m
    from public.memberships ms
    join public.membership_plans p on p.id = ms.plan_id
    where ms.user_id = new.user_id
      and ms.status = 'active'
      and (now() at time zone 'Asia/Ulaanbaatar')::date between ms.start_date and ms.end_date
      and (c.starts_at at time zone 'Asia/Ulaanbaatar')::date <= ms.end_date
    order by ms.end_date desc
    limit 1;

    if not found then
      raise exception 'Идэвхтэй гишүүнчлэл байхгүй байна. Эхлээд багц худалдан аваарай';
    end if;

    if m.class_limit is not null then
      select count(*) into used
      from public.bookings b
      join public.classes cl on cl.id = b.class_id
      where b.user_id = new.user_id
        and b.status <> 'cancelled'
        and (cl.starts_at at time zone 'Asia/Ulaanbaatar')::date between m.start_date and m.end_date
        and b.id is distinct from new.id;
      if used >= m.class_limit then
        raise exception 'Таны багцын ангийн эрх дууссан байна';
      end if;
    end if;
  end if;

  return new;
end;
$$;


-- ---------- 2. ШИНЭ ТӨРЛҮҮД ----------
insert into public.class_types (name, description, level)
select v.name, v.description, v.level
from (values
  ('CrossFit WOD', 'Өдрийн WOD: өргөлт, гимнастик, кардиог хослуулсан өндөр эрчимтэй бүлгийн дасгал.', 'advanced'),
  ('Boxing Fit', 'Бокс, цохилтын техник, хөлийн хөдөлгөөн. Стресс гаргаж, тэсвэр нэмнэ.', 'intermediate'),
  ('Kettlebell Power', 'Kettlebell-ээр бүх биеийн хүч, тэсвэрийн дасгал.', 'intermediate'),
  ('Mobility & Stretch', 'Үе мөч, булчингийн уян хатан байдал, дасгалын дараах сэргэлт.', 'beginner'),
  ('Jump Rope Cardio', 'Скакалк, хөлийн хурд, зохицол. Кардио болон тэсвэрийг нэмнэ.', 'beginner')
) as v(name, description, level)
where not exists (select 1 from public.class_types t where t.name = v.name);

insert into public.trainers (name, bio, specialty)
select v.name, v.bio, v.specialty
from (values
  ('Тэмүүлэн', 'CrossFit Level 1 дасгалжуулагч. Өргөлт, гимнастикийн техник заана.', 'CrossFit, Kettlebell'),
  ('Номин', 'Мобилити, сунгалт, нуруу хүзүүний эмчилгээний дасгал.', 'Mobility, Pilates'),
  ('Энхжин', 'Бокс болон кардио дасгалын дасгалжуулагч.', 'Boxing, HIIT')
) as v(name, bio, specialty)
where not exists (select 1 from public.trainers t where t.name = v.name);

-- ---------- 3. ХУВААРЬ (ирэх 14 хоног) ----------
-- dows: 0=Ням ... 6=Бямба (Улаанбаатарын цагаар)
with slots(type_name, hhmm, dows, trainer_name, cap, level_price) as (
  values
  ('CrossFit WOD',       '07:00', array[1,3,5],     'Тэмүүлэн', 14, 0),
  ('CrossFit WOD',       '18:30', array[1,2,4,6],   'Тэмүүлэн', 14, 0),
  ('Boxing Fit',         '19:30', array[2,4],       'Энхжин',   12, 0),
  ('Kettlebell Power',   '12:15', array[1,3,5],     'Тэмүүлэн', 12, 0),
  ('Mobility & Stretch', '20:30', array[1,3,5,0],   'Номин',    16, 0),
  ('Jump Rope Cardio',   '08:00', array[2,4,6],     'Энхжин',   14, 0),
  ('Hatha Yoga',         '08:30', array[1,3,5,0],   null,       14, 0),
  ('Vinyasa Flow',       '18:00', array[2,4,6],     null,       14, 0),
  ('Power Yoga',         '17:30', array[1,3,5],     null,       12, 0),
  ('HIIT',               '06:45', array[2,4,6],     'Энхжин',   16, 0),
  ('Pilates',            '10:00', array[1,3,5,6],   'Номин',    10, 0)
),
tr as (
  select id, row_number() over (order by id) as rn, count(*) over () as cnt from public.trainers
),
days as (
  select g as d,
         ((now() at time zone 'Asia/Ulaanbaatar')::date + g) as local_date
  from generate_series(0, 13) g
)
insert into public.classes (class_type_id, trainer_id, starts_at, duration_min, capacity, price)
select ct.id,
       coalesce(
         (select t.id from public.trainers t where t.name = s.trainer_name),
         (select tr.id from tr where tr.rn = (days.d + length(s.type_name)) % tr.cnt + 1)
       ),
       ((days.local_date + s.hhmm::time) at time zone 'Asia/Ulaanbaatar'),
       60, s.cap, s.level_price
from slots s
join public.class_types ct on lower(ct.name) like lower(s.type_name) || '%'
cross join days
where extract(dow from days.local_date)::int = any (s.dows)
  and ((days.local_date + s.hhmm::time) at time zone 'Asia/Ulaanbaatar') > now()
  and not exists (
    select 1 from public.classes c
    where c.class_type_id = ct.id
      and c.starts_at = ((days.local_date + s.hhmm::time) at time zone 'Asia/Ulaanbaatar')
  );
