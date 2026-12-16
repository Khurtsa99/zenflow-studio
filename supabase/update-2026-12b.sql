-- ZenFlow: CrossFit багуудын ангиуд + нэмэлт дасгалжуулагч (дахин ажиллуулахад давхардахгүй)
insert into public.trainers (name, bio, specialty, photo_url)
select v.name, v.bio, v.specialty, v.photo
from (values
 ('Баатар','CrossFit Level 2 дасгалжуулагч. Өргөлт, хүчний бэлтгэл.','CrossFit, Weightlifting','https://images.unsplash.com/photo-1704223523169-52feeed90365?auto=format&fit=crop&crop=faces&w=600&h=600&q=75'),
 ('Ганболд','Функциональ фитнес, тэсвэрийн дасгалжуулагч.','CrossFit, Hyrox','https://images.unsplash.com/photo-1738523686520-5965d77ab471?auto=format&fit=crop&crop=faces&w=600&h=600&q=75'),
 ('Дөлгөөн','Гимнастик, биеийн жингийн дасгалын мэргэжилтэн.','CrossFit, Gymnastics','https://images.unsplash.com/photo-1619361814016-4acc36025fa9?auto=format&fit=crop&crop=faces&w=600&h=600&q=75'),
 ('Хангай','Өглөөний бүлгийн дасгал, кардио тэсвэр.','CrossFit, Cardio','https://images.unsplash.com/photo-1619361794061-d050a4f1c8a2?auto=format&fit=crop&crop=faces&w=600&h=600&q=75'),
 ('Оюунаа','Эрчимтэй бүлгийн дасгал, хөдөлгөөний техник.','CrossFit, HIIT','https://images.unsplash.com/photo-1586323289103-e309634e2a1b?auto=format&fit=crop&crop=faces&w=600&h=600&q=75'),
 ('Мөнхзул','Kettlebell болон бүх биеийн хүч.','Kettlebell, CrossFit','https://images.unsplash.com/photo-1602192405339-2d9e2e34a972?auto=format&fit=crop&crop=faces&w=600&h=600&q=75'),
 ('Анужин','Эрчимтэй дасгал, сэргэлтийн мэргэжилтэн.','CrossFit, Mobility','https://images.unsplash.com/photo-1660542533997-3ded9fc480f1?auto=format&fit=crop&crop=faces&w=600&h=600&q=75'),
 ('Цэцэг','Өргөлт, тэнцвэр, уян хатан байдал.','CrossFit, Pilates','https://images.unsplash.com/photo-1548690312-e3b507d8c110?auto=format&fit=crop&crop=faces&w=600&h=600&q=75')
) as v(name,bio,specialty,photo)
where not exists (select 1 from public.trainers t where t.name=v.name);

insert into public.class_types (name, description, level, image_url)
select v.name, v.descr, v.lvl, v.img
from (values
 ('Infinity CrossFit','Кроссфит гэж юу вэ? Эрүүл мэнд ба фитнессийн гол үндэс. Аюулгүй, үр дүнтэй дасгал хөдөлгөөн.','intermediate','/classes/infinity.jpg'),
 ('Beastmode CrossFit','Өндөр эрчимтэй WOD, хүч тэсвэрийг хамтад нь хөгжүүлнэ.','advanced','/classes/beastmode.jpg'),
 ('Bravo Team','Багаараа хийх CrossFit. Хөдөлгөөний техник, өргөлт, кардио.','intermediate','/classes/bravo-team.jpg'),
 ('Clan CrossFit','Нэгдсэн бүлэг, дэмжсэн орчин. Бүх түвшинд тохирсон WOD.','beginner','/classes/clan.jpg'),
 ('Alpha Team','Өглөөний эрч хүчтэй CrossFit. Хүч, хурд, тэсвэр.','intermediate','/classes/alpha-team.jpg'),
 ('Foxtrot CrossFit','Хурдтай, хөгжилтэй WOD. Гимнастик ба өргөлтийн холимог.','intermediate','/classes/foxtrot.jpg'),
 ('Hyrox Gym','Hyrox тэмцээнд бэлтгэх гүйлт ба функциональ станцын дасгал.','advanced','/classes/hyrox.jpg'),
 ('Kriss Cross','Kettlebell болон өргөлтөд суурилсан хүчний анги.','intermediate','/classes/kriss-cross.jpg'),
 ('Delta Team','Хүчний бэлтгэл, техникийн сайжруулалт. Ахисан түвшин.','advanced','/classes/delta-team.jpg'),
 ('Snatch','Олимпийн өргөлт: snatch, clean & jerk техник.','advanced','/classes/snatch.jpg'),
 ('Mad Mamba','Хамгийн эрчимтэй WOD. Хүч чадлаа сорь.','advanced','/classes/mad-mamba.jpg')
) as v(name,descr,lvl,img)
where not exists (select 1 from public.class_types t where t.name=v.name);

-- зургийг шинэчлэх (өмнө нэмсэн бол)
update public.class_types t set image_url=v.img
from (values ('Infinity CrossFit','/classes/infinity.jpg'),('Beastmode CrossFit','/classes/beastmode.jpg'),('Bravo Team','/classes/bravo-team.jpg'),('Clan CrossFit','/classes/clan.jpg'),('Alpha Team','/classes/alpha-team.jpg'),('Foxtrot CrossFit','/classes/foxtrot.jpg'),('Hyrox Gym','/classes/hyrox.jpg'),('Kriss Cross','/classes/kriss-cross.jpg'),('Delta Team','/classes/delta-team.jpg'),('Snatch','/classes/snatch.jpg'),('Mad Mamba','/classes/mad-mamba.jpg')) as v(n,img)
where t.name=v.n;

-- йогийн ангид нэг багш оноох (ирээдүйн ангиуд)
update public.classes c set trainer_id=(select id from public.trainers where name='Сарнай' limit 1)
from public.class_types t
where c.class_type_id=t.id and t.name in ('Hatha Yoga','Vinyasa Flow') and c.starts_at>now()
  and exists (select 1 from public.trainers where name='Сарнай');
update public.classes c set trainer_id=(select id from public.trainers where name='Анужин' limit 1)
from public.class_types t
where c.class_type_id=t.id and t.name='Power Yoga' and c.starts_at>now();

-- хуваарь (ирэх 14 хоног)
with slots(type_name,hhmm,dows,trainer_name,cap) as (values
 ('Infinity CrossFit','17:00',array[2,4],'Баатар',14),
 ('Beastmode CrossFit','19:00',array[1,3,5],'Ганболд',14),
 ('Bravo Team','07:30',array[2,4,6],'Дөлгөөн',14),
 ('Clan CrossFit','20:00',array[2,4,6],'Хангай',16),
 ('Alpha Team','06:00',array[1,3,5],'Оюунаа',14),
 ('Foxtrot CrossFit','07:30',array[1,3,5],'Мөнхзул',14),
 ('Hyrox Gym','20:15',array[1,3,5],'Тэмүүлэн',12),
 ('Kriss Cross','09:00',array[1,3,5],'Цэцэг',14),
 ('Delta Team','10:30',array[2,4,6],'Анужин',12),
 ('Snatch','16:00',array[1,3,5],'Баатар',10),
 ('Mad Mamba','19:30',array[2,4,6],'Ганболд',12)
), days as (
 select g d, ((now() at time zone 'Asia/Ulaanbaatar')::date+g) local_date from generate_series(0,13) g
)
insert into public.classes (class_type_id,trainer_id,starts_at,duration_min,capacity,price)
select ct.id,(select t.id from public.trainers t where t.name=s.trainer_name limit 1),
 ((days.local_date+s.hhmm::time) at time zone 'Asia/Ulaanbaatar'),60,s.cap,0
from slots s join public.class_types ct on ct.name=s.type_name
cross join days
where extract(dow from days.local_date)::int = any(s.dows)
 and ((days.local_date+s.hhmm::time) at time zone 'Asia/Ulaanbaatar')>now()
 and exists (select 1 from public.trainers t where t.name=s.trainer_name)
 and not exists (select 1 from public.classes c where c.class_type_id=ct.id and c.starts_at=((days.local_date+s.hhmm::time) at time zone 'Asia/Ulaanbaatar'));

select (select count(*) from public.trainers) trainers,(select count(*) from public.class_types) types,(select count(*) from public.classes where starts_at>now()) upcoming;
