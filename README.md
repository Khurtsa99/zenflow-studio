# ZenFlow Studio: фитнес, йогийн гишүүнчлэл ба ангийн бүртгэл

SWE334 Internet Programming-ийн бие даалтын төсөл. **React (Vite) + Supabase + QPay (Botxon gateway) + Vercel.**

🔗 **Ажиллаж буй холбоос:** VERCEL_URL

## Шийдэх асуудал
Жижиг фитнес, йогийн студиуд гишүүнчлэл, ангийн хуваарь, ирцээ Facebook, дэвтэр эсвэл Excel-ээр удирддаг. Үүнээс болж анги хэт дүүрэх, төлбөр алдагдах, гишүүнчлэлийн хугацаа мартагдах асуудал гардаг. ZenFlow эдгээрийг нэг системд нэгтгэнэ: хуваарь, онлайн QPay төлбөр, QR ирц, админы статистик.

## Хэрэглэгчийн төрөл
| Эрх | Боломж |
|---|---|
| Зочин | Анги, багш, арга хэмжээ, багц харах. Хайх, шүүх, эрэмбэлэх, 7 хоногийн хуваарь |
| Гишүүн | Багц QPay-ээр худалдан авах, ангид бүртгүүлэх/цуцлах, QR код, захиалгын түүх, прогресс |
| Багш | Өөрийн ангиудын жагсаалт, ирц (багшийн самбар) |
| Админ | Анги, төрөл, багш, багц, арга хэмжээ CRUD. Хэрэглэгчийн эрх, төлбөр, статистик, QR ирц, багшийн хүсэлт |

## Туршилтын эрх
| Эрх | И-мэйл | Нууц үг |
|---|---|---|
| Админ | `admin@zenflow.mn` | `test1234` |
| Гишүүн | `member@zenflow.mn` | `test1234` |
| Багш | `baatar@zenflow.mn` | `test1234` |

## Технологи ба архитектур
- **Frontend:** React 18 + Vite, React Router, Tailwind CSS, Framer Motion, Recharts, react-hot-toast
- **Backend:** Supabase (Auth, PostgreSQL, Storage, RLS, Edge Functions)
- **Төлбөр:** QPay, [Botxon payment gateway](https://botxon.chat/gateway/docs)-оор дамжуулна
- **Байршуулалт:** GitHub + Vercel

```
Хөтөч (React) ──supabase-js──▶ Supabase (Auth, Postgres + RLS, Storage)
      │
      └─ functions.invoke('botxon-pay') ─▶ Edge Function ──Bearer API key──▶ Botxon ─▶ QPay
                                               ▲                                 │
                                               └──── botxon-webhook (HMAC) ◀─────┘
```

## Суулгах заавар (local)
```bash
npm install
cp .env.example .env     # VITE_SUPABASE_URL болон VITE_SUPABASE_ANON_KEY-ээ бөглө
npm run dev              # http://localhost:5173
```
1. [supabase.com](https://supabase.com) дээр төсөл үүсгэнэ.
2. **SQL Editor** дээр дараах файлуудыг **дарааллаар нь** ажиллуулна:
   `supabase/schema.sql` → `update-2026-12.sql` → `update-2026-12b.sql` → `update-2026-12c.sql` → `update-2026-12d.sql`
3. **Authentication → URL Configuration:** Site URL болон Redirect URL-д `http://localhost:5173/**` болон production домэйнээ нэмнэ. Нууц үг сэргээхэд хэрэгтэй.
4. App дээр бүртгүүлээд админ болгоно:
   ```sql
   update public.profiles set role = 'admin' where email = 'ТАНЫ_EMAIL';
   ```

## Төлбөрийн тохиргоо (QPay, Botxon)
1. [botxon.chat/gateway](https://botxon.chat/gateway) дээр бүртгүүлж `gw_live_…` API түлхүүр болон `whsec_…` webhook secret авна.
2. Supabase → **Edge Functions → Secrets** хэсэгт нэмнэ. **Кодонд эсвэл `.env`-д бүү бич**:
   - `BOTXON_API_KEY` = `gw_live_…`
   - `BOTXON_WEBHOOK_SECRET` = `whsec_…`
3. Функцуудыг deploy хийнэ:
   ```bash
   supabase functions deploy botxon-pay
   supabase functions deploy botxon-webhook --no-verify-jwt
   ```
4. Botxon-д webhook URL өгнө: `https://<PROJECT_REF>.supabase.co/functions/v1/botxon-webhook`

### Төлбөрийн урсгал
1. Гишүүн **Гишүүнчлэл → QPay-ээр худалдан авах** товч дарна.
2. `botxon-pay` (`action: 'create'`) нь `memberships`, `payments` мөрүүдийг **pending** төлөвтэй үүсгээд Botxon-оос QPay нэхэмжлэх авч QR болон банкны холбоосуудыг буцаана.
3. Хэрэглэгч банкны апп-аар төлнө.
4. Төлөв **хоёр замаар** шинэчлэгдэнэ:
   - **Webhook:** `botxon-webhook` нь `X-Botxon-Signature`-ийг HMAC-SHA256-аар шалгаж, дүнг тулгаад `payments.status = 'paid'`, `memberships.status = 'active'` болгоно.
   - **Polling (нөөц):** QR цонх 3 секунд тутам `botxon-pay` (`action: 'status'`)-ыг дуудна. Тэр нь Botxon-оос `GET /invoices/{id}` шалгаж мөн адил идэвхжүүлнэ.
5. Төлөгдмөгц `/payment/success` хуудас руу шилжинэ.

### Төлбөр туршиж үзэх
Botxon нь **live** түлхүүртэй, sandbox байхгүй тул жинхэнэ мөнгө төлөгдөнө. Туршихдаа:
1. Админаар нэвтэрч **Админ → Багцууд**-аас 100₮, 1 хоногийн туршилтын багц нэмнэ.
2. Гишүүнээр нэвтэрч тэр багцыг QPay-ээр төлнө.
3. Supabase → Table Editor → `payments`, `memberships`-д `paid` / `active` болсныг шалгана.
4. Туршилтын дараа багцыг идэвхгүй болгоно.

## Байршуулалт (Vercel)
1. Кодоо GitHub-д push хийнэ.
2. Vercel дээр репог import хийнэ (Framework: **Vite**).
3. **Environment Variables:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
4. **Settings → Domains** дээр домэйнээ холбоно (HTTPS автоматаар).
5. Supabase Auth-ын Site URL, Redirect URL-д production домэйнээ нэмнэ.

`vercel.json` нь `/classes/5` гэх мэт SPA route-уудыг refresh хийхэд ажиллуулдаг.

## Аюулгүй байдал
- **11 хүснэгт бүгдэд RLS** идэвхтэй. Гишүүн зөвхөн өөрийн `bookings`, `memberships`, `payments`-ыг харна.
- `memberships`, `payments`-д хэрэглэгч бичих эрхгүй. Зөвхөн Edge Function (service_role) бичнэ.
- Хэрэглэгч `role`-оо өөрчилж чадахгүй (`profiles_update_own` policy).
- `service_role` болон Botxon түлхүүр **frontend болон репод байхгүй**, зөвхөн Supabase Secrets-д хадгалагдана.
- Webhook нь гарын үсгээр баталгааждаг. Хуурамч хүсэлт 401 буцаана.
- `.env` нь `.gitignore`-д орсон. `.env.example` нь зөвхөн public түлхүүрийн жишээ.

## Шаардлагын биелэлт
| Шаардлага | Хаана |
|---|---|
| Бүртгэл, эрх, нууц үг сэргээх | `context/AuthContext.jsx`, `pages/Login`, `Register`, `ForgotPassword`, `ResetPassword`, `ProtectedRoute`, `AdminRoute`, `TrainerRoute` |
| 6+ хүснэгт, PK/FK, 1:N, N:M | `supabase/*.sql` (11 хүснэгт, `bookings` = profiles ↔ classes N:M), `docs/zenflow-erd.png` |
| CRUD, validation, устгахын өмнө баталгаажуулах | `components/AdminCrud.jsx`, `ConfirmDialog.jsx` |
| Зураг (Storage, урьдчилан харах, хязгаар) | `components/ImageUpload.jsx`, `lib/storage.js` (2MB, jpg/png/webp) |
| Төлбөр + webhook | `supabase/functions/botxon-pay`, `botxon-webhook`, `components/QPayModal.jsx`, `pages/Plans.jsx`, `PaymentSuccess.jsx` |
| Хайлт, шүүлт, эрэмбэ, хуудаслалт | `pages/Classes.jsx` (нэр, түвшин, багш, огноо, эрэмбэ, pagination), `Trainers.jsx`, `Events.jsx`, админ хүснэгтүүд |
| Админ самбар (график, хүснэгт) | `pages/admin/Dashboard.jsx` |
| UI/UX (responsive, loading/empty/error, toast) | `Spinner`, `EmptyState`, `ErrorBox`, `react-hot-toast` |
