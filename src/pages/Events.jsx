import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { eventParts } from '../lib/content'
import { toDateKey } from '../lib/format'
import Icon from '../components/Icon'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'
import PageHero, { StickyBar } from '../components/PageHero'

const ease = [0.22, 1, 0.36, 1]

// Галерейн сүүлийн мөр хоосон нүдгүй дүүрэхийн тулд сүүлийн картыг өргөсгөнө
function lastWide(n) {
  if (n < 2) return ''
  const cells = n > 2 ? n + 3 : n
  const sm = cells % 2 === 1 ? 'sm:col-span-2' : ''
  const r = cells % 3
  const lg = r === 2 ? 'lg:col-span-2' : r === 1 ? 'lg:col-span-3' : 'lg:col-span-1'
  return `${sm} ${lg}`
}

// Арга хэмжээ эхлэх хүртэлх хугацаа (өдөр, цаг, минут, секунд)
function useCountdown(date) {
  const target = useMemo(() => {
    const [y, m, d] = String(date || '').split('-').map(Number)
    return date ? new Date(y, m - 1, d, 9, 0, 0).getTime() : 0
  }, [date])
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!target) return undefined
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [target])
  const diff = Math.max(0, target - now)
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor(diff / 3600000) % 24,
    m: Math.floor(diff / 60000) % 60,
    s: Math.floor(diff / 1000) % 60,
  }
}

function Countdown({ date }) {
  const c = useCountdown(date)
  if (!c.d && !c.h && !c.m && !c.s) return <p className="font-display text-3xl font-semibold">Өнөөдөр болж байна</p>
  return (
    <div className="flex gap-2 sm:gap-3">
      {[[c.d, 'өдөр'], [c.h, 'цаг'], [c.m, 'минут'], [c.s, 'секунд']].map(([v, l]) => (
        <div key={l} className="min-w-[4.25rem] rounded-2xl bg-white/12 px-3 py-2.5 text-center backdrop-blur">
          <p className="font-display text-3xl font-semibold tabular-nums">{String(v).padStart(2, '0')}</p>
          <p className="text-[11px] font-semibold text-white/65">{l}</p>
        </div>
      ))}
    </div>
  )
}

// Удахгүй болох (эсвэл хамгийн сүүлд болсон) арга хэмжээ: том карт
function Featured({ e, upcoming }) {
  const p = eventParts(e.event_date)
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}
      className="relative isolate overflow-hidden rounded-[2rem] bg-ink-900 text-white">
      {e.cover_url && <img src={e.cover_url} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-ink-900 via-ink-900/70 to-transparent" />
      <div className="grid gap-8 p-7 sm:p-10 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div>
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${upcoming ? 'bg-saffron text-ink-900' : 'bg-white/15 text-white'}`}>
            {upcoming && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-900" />}
            {upcoming ? 'Удахгүй болно' : 'Сүүлд болсон'}
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-5xl">{e.title}</h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/75">
            <span className="inline-flex items-center gap-1.5"><Icon name="calendar" size={16} />{p.long}</span>
            {e.location && <span>· {e.location}</span>}
            <span>· {e.category}</span>
          </p>
          {e.description && <p className="mt-4 line-clamp-3 max-w-xl text-white/80">{e.description}</p>}
          <Link to={`/events/${e.id}`} className="btn mt-6 bg-white px-6 py-3 text-ink-900 hover:bg-ink-50">Дэлгэрэнгүй <Icon name="arrow" size={16} /></Link>
        </div>
        {upcoming && (
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-white/60">Эхлэхэд</p>
            <Countdown date={e.event_date} />
          </div>
        )}
      </div>
    </motion.div>
  )
}

function Tile({ e, big, index, wide = '' }) {
  const p = eventParts(e.event_date)
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5, delay: Math.min(index, 6) * 0.05, ease }}
      className={big ? 'sm:col-span-2 sm:row-span-2' : wide}
    >
      <Link to={`/events/${e.id}`} className="group relative block h-full min-h-[15rem] overflow-hidden rounded-3xl bg-ink-800 shadow-soft">
        {e.cover_url && <img src={e.cover_url} alt={e.title} loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
        <div className="absolute left-4 top-4 rounded-2xl bg-white px-3 py-1.5 text-center shadow-soft">
          <p className="font-display text-2xl font-bold leading-none text-ink-900">{p.day}</p>
          <p className="mt-1 text-[11px] font-bold text-ink-500">{p.ym}</p>
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-black/40 px-3 py-1 text-xs font-bold text-white backdrop-blur">{e.category}</span>
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 className={`font-display font-semibold text-white ${big ? 'text-3xl sm:text-4xl' : 'text-xl'}`}>{e.title}</h3>
          {e.location && <p className="mt-1 text-sm text-white/75">{e.location}</p>}
          {big && e.description && <p className="mt-3 line-clamp-2 max-w-lg text-sm text-white/80">{e.description}</p>}
        </div>
      </Link>
    </motion.div>
  )
}

export default function Events() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cat, setCat] = useState('all')
  const [year, setYear] = useState('all')

  async function load() {
    setLoading(true); setError('')
    const { data, error: err } = await supabase.from('events').select('*').order('event_date', { ascending: false })
    if (err) setError(err.message); else setRows(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const today = toDateKey(new Date())
  const upcoming = rows.filter((r) => r.event_date >= today).sort((a, b) => (a.event_date < b.event_date ? -1 : 1))
  const past = rows.filter((r) => r.event_date < today)
  const featured = upcoming[0] || past[0]
  const archive = past.filter((r) => r !== featured)

  const cats = ['all', ...new Set(archive.map((r) => r.category))]
  const years = ['all', ...new Set(archive.map((r) => eventParts(r.event_date).y))]
  const list = archive.filter((r) => (cat === 'all' || r.category === cat) && (year === 'all' || eventParts(r.event_date).y === year))

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Өдөрлөг ба арга хэмжээ"
        title="Арга хэмжээ"
        text="Марафон, тэмцээн, нээлттэй өдөрлөг. ZenFlow-ийн хамт олны дурсамжит мөчүүд."
        image={rows[0]?.cover_url}
        stats={loading || error ? [] : [
          { v: rows.length, l: 'Нийт арга хэмжээ' },
          { v: upcoming.length, l: 'Удахгүй болох' },
          { v: new Set(rows.map((r) => eventParts(r.event_date).y)).size, l: 'Жил' },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4">
        {loading ? <div className="py-16"><Spinner /></div> : error ? <div className="mt-8"><ErrorBox message={error} onRetry={load} /></div> : rows.length === 0 ? (
          <p className="mt-8 rounded-3xl border border-dashed border-ink-200 p-10 text-center text-sm text-ink-500">Арга хэмжээ одоогоор алга.</p>
        ) : (
          <>
            <div className="mt-10"><Featured e={featured} upcoming={featured.event_date >= today} /></div>

            {upcoming.length > 1 && (
              <section className="mt-12">
                <h2 className="font-display text-2xl font-semibold text-ink-900">Удахгүй болох бусад</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {upcoming.slice(1).map((e, i) => <Tile key={e.id} e={e} index={i} />)}
                </div>
              </section>
            )}

            {archive.length > 0 && (
              <section className="mt-14">
                <h2 className="font-display text-3xl font-semibold text-ink-900">Дурсамжит мөчүүд</h2>
                <StickyBar>
                  <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4">
                    {cats.map((c) => <button key={c} type="button" onClick={() => setCat(c)} className={`chip py-2 ${cat === c ? 'chip-active' : ''}`}>{c === 'all' ? 'Бүх төрөл' : c}</button>)}
                    <span className="mx-1 h-6 w-px shrink-0 bg-ink-200" aria-hidden="true" />
                    {years.map((y) => <button key={y} type="button" onClick={() => setYear(y)} className={`chip py-2 ${year === y ? 'chip-active' : ''}`}>{y === 'all' ? 'Бүх он' : y}</button>)}
                  </div>
                </StickyBar>
                {list.length === 0 ? (
                  <p className="mt-6 rounded-3xl border border-dashed border-ink-200 p-10 text-center text-sm text-ink-500">Энэ шүүлтүүрт тохирох арга хэмжээ алга.</p>
                ) : (
                  <motion.div layout className="mt-6 grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence>
                      {list.map((e, i) => <Tile key={e.id} e={e} index={i} big={i === 0 && list.length > 2} wide={i === list.length - 1 ? lastWide(list.length) : ''} />)}
                    </AnimatePresence>
                  </motion.div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}
