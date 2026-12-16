import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { formatMNT } from '../lib/format'
import TrainerCarousel from '../components/TrainerCarousel'
import EventCard from '../components/EventCard'
import ClassPoster from '../components/ClassPoster'
import Marquee from '../components/Marquee'
import CountUp from '../components/CountUp'
import ClassPanels from '../components/ClassPanels'
import { typeImage } from '../lib/theme'
import Icon from '../components/Icon'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'

const steps = [
  { title: 'Багцаа сонго', text: 'Сарын эсвэл улирлын гишүүнчлэлээс өөрт тохирохыг нь онлайнаар төл.' },
  { title: 'Ангидаа бүртгүүл', text: 'Цаг, дасгалжуулагч, үлдсэн суудлыг хараад нэг товшилтоор бүртгүүл.' },
  { title: 'QR-аараа ирцээ бүртгүүл', text: 'Бүртгэл бүр QR кодтой. Студид ирээд уншуулахад л болно.' },
]

const ease = [0.22, 1, 0.36, 1]
const reveal = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease },
}

export default function Home() {
  const [classes, setClasses] = useState([])
  const [trainers, setTrainers] = useState([])
  const [minPrice, setMinPrice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [types, setTypes] = useState([])
  const [events, setEvents] = useState([])
  const [milestones, setMilestones] = useState([])

  async function load() {
    setLoading(true)
    setError('')
    const [c, p, t, ty, ev, ms] = await Promise.all([
      supabase.from('classes').select('*, class_types(name, level, image_url), trainers(name)').gte('starts_at', new Date().toISOString()).order('starts_at').limit(4),
      supabase.from('membership_plans').select('price').eq('is_active', true).order('price').limit(1),
      supabase.from('trainers').select('id, name, specialty, photo_url, title, experience_years').order('experience_years', { ascending: false, nullsFirst: false }),
      supabase.from('class_types').select('id, name, description, level, image_url').order('id'),
      supabase.from('events').select('*').order('event_date', { ascending: false }).limit(3),
      supabase.from('club_milestones').select('*').order('year', { ascending: false }).limit(5),
    ])
    const err = c.error || p.error || t.error || ty.error
    if (err) setError(err.message)
    else {
      setClasses(c.data)
      setMinPrice(p.data?.[0]?.price ?? null)
      setTrainers(t.data || [])
      setTypes(ty.data || [])
      setEvents(ev.data || [])
      setMilestones((ms.data || []).slice().reverse())
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // Төрөл бүрийн хамгийн ойрын анги (hero дээр харагдана)
  const [nextByType, setNextByType] = useState({})
  useEffect(() => {
    supabase.from('classes').select('id, class_type_id, starts_at').gte('starts_at', new Date().toISOString()).order('starts_at').limit(300)
      .then(({ data }) => {
        const m = {}
        ;(data || []).forEach((r) => { if (!m[r.class_type_id]) m[r.class_type_id] = r })
        setNextByType(m)
      })
  }, [])

  const teams = types.filter((t) => (t.image_url || '').startsWith('/classes/'))
  // Сунадаг баганад голлон CrossFit багуудын лого зурагтайг гаргана
  const logoOrder = ['infinity', 'beastmode', 'mad-mamba', 'bravo-team', 'alpha-team', 'foxtrot', 'hyrox', 'snatch']
  const fileOf = (t) => (t.image_url || '').split('/').pop().replace(/\.\w+$/, '')
  const crossfitPicks = logoOrder.map((k) => teams.find((t) => fileOf(t) === k)).filter(Boolean)
  const extraPicks = ['Hatha Yoga'].map((n) => types.find((t) => t.name === n)).filter(Boolean)
  const showcase = crossfitPicks.length >= 4
    ? [...crossfitPicks, ...extraPicks]
    : ['Hatha Yoga', 'Infinity CrossFit', 'Vinyasa Flow', 'Beastmode CrossFit', 'HIIT', 'Alpha Team', 'Boxing Fit', 'Hyrox Gym'].map((n) => types.find((t) => t.name === n)).filter(Boolean)
  const rest = types.filter((t) => !showcase.includes(t))

  return (
    <div>
      {/* HERO: энгийн, зураггүй */}
      <section className="relative overflow-hidden px-4 pb-16 pt-16 sm:pb-24 sm:pt-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-tenger-100/80 via-tenger-50/40 to-transparent" />
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-tenger-300/40 blur-3xl" />
        <div className="relative mx-auto max-w-3xl text-center">
          <motion.p {...reveal} className="text-sm font-bold text-tenger-700">ZenFlow Studio · Йога ба фитнес</motion.p>
          <motion.h1 {...reveal} className="mt-4 font-display text-4xl font-semibold leading-tight text-ink-900 sm:text-6xl">Бие, оюунаа <span className="text-tenger-600">нэг дор</span> хөгжүүл.</motion.h1>
          <motion.p {...reveal} className="mx-auto mt-5 max-w-xl text-lg text-ink-600">Йога, Pilates, HIIT, CrossFit, Boxing. Хүссэн ангидаа онлайнаар бүртгүүлж, QR кодоор ирцээ бүртгүүл.</motion.p>
          <motion.div {...reveal} className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/classes" className="btn-teal px-8 py-3 text-base">Ангийн хуваарь</Link>
            <Link to="/plans" className="btn-outline px-8 py-3 text-base">Гишүүнчлэл</Link>
          </motion.div>
          {error && <button type="button" onClick={load} className="btn mt-4 text-tenger-700">Дахин ачаалах</button>}
        </div>
      </section>

      {/* Багуудын лого - төгсгөлгүй гүйдэг эгнээ */}
      {teams.length > 0 && (
        <section className="mt-12 border-y border-ink-100 bg-ink-50 py-10">
          <motion.p {...reveal} className="mb-6 text-center text-sm font-bold tracking-wide text-tenger-700">МАНАЙ CROSSFIT БАГУУД</motion.p>
          <Marquee duration={50}>
            {teams.map((t) => (
              <Link key={t.id} to={`/classes?type=${t.id}`} className="group flex w-44 shrink-0 flex-col items-center">
                <span className="block h-32 w-44 overflow-hidden rounded-2xl ring-1 ring-ink-200 transition duration-500 group-hover:-translate-y-1 group-hover:ring-tenger-400">
                  <img src={typeImage(t, 400)} alt={t.name} loading="lazy" draggable={false} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                </span>
                <span className="mt-3 text-sm font-semibold text-ink-600 group-hover:text-ink-900">{t.name}</span>
              </Link>
            ))}
          </Marquee>
        </section>
      )}

      {/* Тоон үзүүлэлт */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-white bg-white/70 shadow-soft backdrop-blur sm:grid-cols-4">
          {[
            { v: types.length, l: 'Ангийн төрөл' },
            { v: trainers.length, l: 'Дасгалжуулагч' },
            { v: classes.length > 0 ? '14 хоног' : '-', l: 'Урьдчилсан хуваарь' },
            { v: minPrice !== null ? formatMNT(minPrice) : '-', l: 'Гишүүнчлэл эхлэх үнэ' },
          ].map((x, i) => (
            <motion.div key={x.l} {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }} className="border-b border-r border-ink-100 p-5 last:border-r-0 sm:border-b-0 sm:p-6">
              <p className="font-display text-2xl font-semibold text-tenger-700 sm:text-3xl">{typeof x.v === 'number' ? <CountUp to={x.v} /> : x.v}</p>
              <p className="mt-1 text-sm font-semibold text-ink-500">{x.l}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Чиглэлүүдийн гүйдэг эгнээ */}
      <section className="pt-10">
        <Marquee duration={40}>
          {['Yoga', 'Pilates', 'CrossFit', 'HIIT', 'Boxing', 'Hyrox', 'Kettlebell', 'Mobility', 'Jump Rope', 'Olympic Lifting', 'Cardio', 'Stretch'].map((c) => (
            <span key={c} className="inline-flex shrink-0 items-center rounded-full border border-ink-100 bg-white/80 px-6 py-3 text-sm font-bold text-ink-700 shadow-soft transition hover:border-tenger-300 hover:text-tenger-700">{c}</span>
          ))}
        </Marquee>
      </section>

      {/* Клубын танилцуулга */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <motion.div {...reveal}>
            <p className="text-sm font-bold text-tenger-700">Бидний тухай</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-ink-900 sm:text-5xl">7 жилийн турш хамт хөгжиж буй клуб</h2>
            <p className="mt-4 max-w-lg leading-relaxed text-ink-600">ZenFlow 2019 онд йога, Pilates-ийн жижиг студиэр эхэлсэн. Өнөөдөр CrossFit багууд, Boxing, Hyrox бэлтгэлтэй, жил бүр марафон, тэмцээн зохион байгуулдаг хамт олон болсон. 2026 онд Төв талбай дээр Hyrox марафон амжилттай зохион байгуулав.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/about" className="btn-teal px-6 py-3">Түүхтэй танилцах</Link>
              <Link to="/events" className="btn-outline px-6 py-3">Арга хэмжээнүүд</Link>
            </div>
          </motion.div>
          <motion.div {...reveal} className="relative overflow-hidden rounded-[1.75rem] border border-tenger-100 bg-gradient-to-br from-tenger-50 via-white to-saffron/10 p-7 shadow-soft sm:p-9">
            <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-tenger-200/40 blur-2xl" />
            <p className="text-sm font-bold text-tenger-700">Клубын замнал</p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">ZenFlow Time Machine</h3>
            <ul className="relative mt-5 space-y-2.5">
              {milestones.map((m, i) => (
                <motion.li key={m.id} initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08, ease }} whileHover={{ x: 6 }} className="flex items-center gap-4 rounded-2xl border border-white bg-white/70 px-4 py-3 shadow-soft backdrop-blur">
                  <span className="font-display text-xl font-bold text-tenger-700">{m.year}</span>
                  <span className="text-sm text-ink-700">{m.title}</span>
                </motion.li>
              ))}
            </ul>
            <Link to="/about" className="btn-teal mt-6 px-6 py-3">Аялал эхлүүлэх →</Link>
          </motion.div>
        </div>
      </section>

      {/* Сунадаг баганууд: ангийн төрлүүд */}
      {showcase.length > 3 && <ClassPanels items={showcase} total={types.length} />}

      {/* ОЙРЫН АНГИУД (grid, хөндлөн scroll-гүй) */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <motion.div {...reveal} className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-tenger-700">Удахгүй эхлэх</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Ойрын ангиуд</h2>
          </div>
          <Link to="/classes" className="text-sm font-bold text-tenger-700 hover:underline">Бүх хуваарь →</Link>
        </motion.div>
        {loading ? <Spinner /> : error ? <ErrorBox message={error} onRetry={load} /> : classes.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-ink-200 p-10 text-center text-sm text-ink-500">Одоогоор товлогдсон анги алга байна.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {classes.map((c, i) => (
              <motion.div key={c.id} {...reveal} transition={{ ...reveal.transition, delay: i * 0.07 }}><ClassPoster cls={c} /></motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ГУРВАН АЛХАМ */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <motion.div {...reveal} className="mb-8">
          <p className="text-sm font-bold text-tenger-700">Хэрхэн ажилладаг вэ</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Гурван алхамаар</h2>
        </motion.div>
        <ol className="relative grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <motion.li key={s.title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.1 }} whileHover={{ y: -6 }} className="group relative overflow-hidden rounded-[1.6rem] border border-ink-100 bg-white/70 p-7 shadow-soft backdrop-blur transition-shadow hover:shadow-lift">
              <span className="pointer-events-none absolute -right-3 -top-5 font-display text-8xl font-semibold text-tenger-100/80 transition group-hover:text-tenger-200/80">0{i + 1}</span>
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-tenger-600 font-display text-base font-semibold text-white">{i + 1}</span>
              <h3 className="relative mt-5 font-display text-xl font-semibold text-ink-900">{s.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-ink-600">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* ДАСГАЛЖУУЛАГЧИД */}
      {trainers.length > 0 && (
        <section className="mt-20 bg-gradient-to-b from-mist via-tenger-50/50 to-mist py-16">
          <div className="mx-auto max-w-6xl px-4">
            <motion.div {...reveal} className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-tenger-700">Манай баг</p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Бидний дасгалжуулагчид</h2>
              </div>
              <Link to="/trainers" className="text-sm font-bold text-tenger-700 hover:underline">Бүх багш →</Link>
            </motion.div>
            <TrainerCarousel trainers={trainers} />
          </div>
        </section>
      )}

      {/* АРГА ХЭМЖЭЭ */}
      {events.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-20">
          <motion.div {...reveal} className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-tenger-700">Өдөрлөг ба арга хэмжээ</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Дурсамжит мөчүүд</h2>
            </div>
            <Link to="/events" className="text-sm font-bold text-tenger-700 hover:underline">Бүх арга хэмжээ →</Link>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-3">{events.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}</div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <motion.div {...reveal} className="relative overflow-hidden rounded-[2rem] border border-tenger-100 bg-gradient-to-br from-tenger-50 via-white to-saffron/10 p-8 shadow-soft sm:p-12">
          <motion.div animate={{ x: [0, 40, 0], y: [0, -20, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-saffron/25 blur-3xl" />
          <motion.div animate={{ x: [0, -30, 0], y: [0, 24, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-tenger-200/50 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Эхний ангидаа бүртгүүл</h2>
              {minPrice !== null && <p className="mt-3 text-ink-600">Гишүүнчлэл {formatMNT(minPrice)}-аас эхэлнэ.</p>}
            </div>
            <Link to="/plans" className="btn-teal px-8 py-3 text-base">Багц сонгох <Icon name="arrow" size={18} /></Link>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
