import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { eventParts } from '../lib/content'
import CountUp from '../components/CountUp'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import { photoFor } from '../lib/theme'

const ease = [0.22, 1, 0.36, 1]
const reveal = (i = 0) => ({ initial: { opacity: 0, y: 32 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.7, delay: i * 0.08, ease } })

const VALUES = [
  { e: '🧘', bg: '#CFEBDD', t: 'Бие ба оюун', d: 'Хүч чадал, уян хатан байдал, сэтгэлийн тайвшралыг тэнцвэртэй хөгжүүлнэ.' },
  { e: '🤝', bg: '#C7DBFF', t: 'Хамт олон', d: 'Баг, найз нөхөдтэйгөө хамт хийх дасгал илүү урам өгч, тогтмол болгодог.' },
  { e: '🎓', bg: '#FAD27A', t: 'Мэргэжлийн багш', d: 'Сертификаттай дасгалжуулагчид зөв техник, аюулгүй байдлыг эрхэмлэнэ.' },
  { e: '📈', bg: '#FFC2C9', t: 'Ахиц дэвшил', d: 'Ирц, прогрессоо хянаж, жижиг ахиц бүрээ харж урамшина.' },
]

export default function About() {
  const [ms, setMs] = useState([])
  const [events, setEvents] = useState([])
  const [counts, setCounts] = useState({ trainers: 0, types: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [year, setYear] = useState(null)
  const tlRef = useRef(null)
  const scrollTl = (dir) => tlRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' })

  async function load() {
    setLoading(true); setError('')
    const [a, b, c, d] = await Promise.all([
      supabase.from('club_milestones').select('*').order('year'),
      supabase.from('events').select('*').order('event_date'),
      supabase.from('trainers').select('id', { count: 'exact', head: true }),
      supabase.from('class_types').select('id', { count: 'exact', head: true }),
    ])
    const err = a.error || b.error
    if (err) setError(err.message)
    else {
      setMs(a.data); setEvents(b.data)
      setCounts({ trainers: c.count || 0, types: d.count || 0 })
      const ys = [...new Set([...a.data.map((x) => x.year), ...b.data.map((x) => eventParts(x.event_date).y)])].sort()
      setYear(ys[ys.length - 1] ?? null)
    }
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const years = useMemo(() => [...new Set([...ms.map((x) => x.year), ...events.map((x) => eventParts(x.event_date).y)])].sort(), [ms, events])
  const first = ms[0]?.year || 2019
  const age = new Date().getFullYear() - first

  if (loading) return <div className="py-24"><Spinner /></div>
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorBox message={error} onRetry={load} /></div>

  const collage = events.filter((e) => e.cover_url).slice(-3).reverse()

  return (
    <div>
      <PageHero
        eyebrow="ZenFlow Studio"
        title={`${age} жил хамтдаа`}
        text={`${first} онд йогийн жижиг студиэр эхэлсэн ZenFlow өнөөдөр ${counts.types} төрлийн ангитай, ${counts.trainers} дасгалжуулагчтай хамт олон болсон.`}
        image={photoFor('hatha', 1400)}
        stats={[
          { v: <><CountUp to={age} /> жил</>, l: 'Үйл ажиллагаа' },
          { v: <CountUp to={counts.trainers} />, l: 'Дасгалжуулагч' },
          { v: <CountUp to={counts.types} />, l: 'Ангийн төрөл' },
          { v: <><CountUp to={1200} />+</>, l: 'Гишүүн' },
        ]}
      >
        <Link to="/classes" className="btn bg-white px-6 py-3 text-ink-900 hover:bg-ink-50">Анги үзэх <Icon name="arrow" size={16} /></Link>
        <Link to="/plans" className="btn border border-white/30 px-6 py-3 text-white hover:bg-white/10">Гишүүн болох</Link>
      </PageHero>

      {/* Бидний түүх: текст + зургийн коллаж */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-20 md:grid-cols-2">
        <motion.div {...reveal()}>
          <p className="text-sm font-bold text-tenger-700">Бидний түүх</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Бие ба оюуныг нэг дор</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-600">ZenFlow {first} онд йога, Pilates-ийн жижиг студиэр эхэлж, өнөөдөр CrossFit, Boxing, Hyrox зэрэг {counts.types} төрлийн ангитай, {counts.trainers} дасгалжуулагчтай хамт олон болсон.</p>
          <p className="mt-3 leading-relaxed text-ink-600">Анхан шатнаас тэмцээнд бэлтгэж буй тамирчин хүртэл хүн бүрт тохирох анги, хуваарь, багшийг олоход тусалдаг.</p>
        </motion.div>
        {collage.length > 0 && (
          <motion.div {...reveal(1)} className="grid h-[22rem] grid-cols-2 grid-rows-2 gap-3">
            {collage.map((e, i) => (
              <Link key={e.id} to={`/events/${e.id}`} className={`group relative overflow-hidden rounded-3xl ${i === 0 ? 'row-span-2' : ''} ${collage.length === 1 ? 'col-span-2 row-span-2' : ''} ${collage.length === 2 && i === 1 ? 'row-span-2' : ''}`}>
                <img src={e.cover_url} alt={e.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-sm font-semibold text-white">{e.title}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </section>

      {/* Үнэт зүйлс */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <motion.div {...reveal()}>
          <p className="text-sm font-bold text-tenger-700">Үнэт зүйлс</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Бидний эрхэмлэдэг зүйл</h2>
        </motion.div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <motion.div key={v.t} {...reveal(i)} whileHover={{ y: -6 }} className="rounded-3xl border border-ink-100 bg-white p-6 shadow-soft">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ backgroundColor: v.bg }} aria-hidden="true">{v.e}</span>
              <h3 className="mt-5 font-display text-xl font-semibold text-ink-900">{v.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{v.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Хөгжлийн замнал: хэвтээ timeline */}
      {ms.length > 0 && (
        <section className="pt-20">
          <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-4">
            <motion.div {...reveal()}>
              <p className="text-sm font-bold text-tenger-700">Түүх</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Хөгжлийн замнал</h2>
            </motion.div>
            <div className="hidden gap-2 sm:flex">
              <button type="button" aria-label="Өмнөх" onClick={() => scrollTl(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-200 bg-white hover:bg-ink-50"><Icon name="arrow" size={18} className="rotate-180" /></button>
              <button type="button" aria-label="Дараах" onClick={() => scrollTl(1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-200 bg-white hover:bg-ink-50"><Icon name="arrow" size={18} /></button>
            </div>
          </div>
          <div ref={tlRef} className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-4 sm:px-[max(1rem,calc((100vw_-_72rem)/2_+_1rem))] scroll-px-4 sm:scroll-px-[max(1rem,calc((100vw_-_72rem)/2_+_1rem))]">
            {ms.map((m, i) => (
              <motion.article key={m.id} {...reveal(Math.min(i, 3))} className="relative w-72 shrink-0 snap-start rounded-3xl border border-ink-100 bg-white p-6 shadow-soft">
                <div className="flex items-center gap-3">
                  <span className="font-display text-4xl font-semibold text-tenger-600">{m.year}</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-tenger-200 to-transparent" />
                  <span className="text-xs font-bold text-ink-400">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-ink-900">{m.title}</h3>
                {m.description && <p className="mt-2 text-sm leading-relaxed text-ink-600">{m.description}</p>}
              </motion.article>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <motion.div {...reveal()} className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-tenger-800 to-tenger-500 p-6 text-white sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <p className="text-sm font-bold text-tenger-200">Time Machine</p>
          <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Он цагаар аялах</h2>
          <p className="mt-2 max-w-xl text-white/75">Он сонгоод тухайн жил клубт юу болсныг хар.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {years.map((y) => (
              <button key={y} type="button" onClick={() => setYear(y)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${year === y ? 'bg-white text-tenger-700' : 'bg-white/15 text-white hover:bg-white/25'}`}>{y}</button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={year} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }} className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wide text-tenger-200">Клубын түүх</p>
                {ms.filter((m) => m.year === year).map((m) => (
                  <div key={m.id} className="rounded-2xl bg-white/12 p-4 backdrop-blur"><p className="font-display text-lg font-semibold">{m.title}</p><p className="mt-1 text-sm text-white/75">{m.description}</p></div>
                ))}
                {ms.filter((m) => m.year === year).length === 0 && <p className="text-sm text-white/60">Энэ онд бүртгэгдсэн түүхэн үе байхгүй.</p>}
              </div>
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wide text-tenger-200">Арга хэмжээ</p>
                {events.filter((e) => eventParts(e.event_date).y === year).map((e) => (
                  <Link key={e.id} to={`/events/${e.id}`} className="flex items-center gap-4 rounded-2xl bg-white/12 p-3 backdrop-blur transition hover:bg-white/20">
                    {e.cover_url && <img src={e.cover_url} alt="" className="h-14 w-20 rounded-xl object-cover" />}
                    <span><span className="block font-display font-semibold">{e.title}</span><span className="text-xs text-white/70">{eventParts(e.event_date).long}</span></span>
                  </Link>
                ))}
                {events.filter((e) => eventParts(e.event_date).y === year).length === 0 && <p className="text-sm text-white/60">Энэ онд арга хэмжээ байхгүй.</p>}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <motion.div {...reveal()} className="flex flex-col items-start justify-between gap-5 rounded-[1.75rem] border border-ink-100 bg-white p-8 shadow-soft sm:flex-row sm:items-center">
          <div><h2 className="font-display text-2xl font-semibold text-ink-900">Манай багтай танилц</h2><p className="mt-1 text-ink-600">Дасгалжуулагчдын профайл, ирэх ангиудыг үз.</p></div>
          <div className="flex gap-3"><Link to="/trainers" className="btn-teal px-6 py-3">Дасгалжуулагчид</Link><Link to="/events" className="btn-outline px-6 py-3">Арга хэмжээ</Link></div>
        </motion.div>
      </section>
    </div>
  )
}
