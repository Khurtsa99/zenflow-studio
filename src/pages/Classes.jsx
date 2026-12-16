import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { LEVELS, formatMNT, formatTime, relativeDay, toDateKey } from '../lib/format'
import { isLogo, logoBg, photoFor, typeImage, typeTheme } from '../lib/theme'
import Icon from '../components/Icon'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'
import EmptyState from '../components/EmptyState'
import ClassRow from '../components/ClassRow'
import PageHero, { StickyBar } from '../components/PageHero'
import Pagination from '../components/Pagination'

const ease = [0.22, 1, 0.36, 1]
const DOW = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя']
const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0]
const PAGE_SIZE = 6
const LEVEL_RANK = { beginner: 0, intermediate: 1, advanced: 2 }
const SORTS = {
  next: 'Ойрын цагаар',
  name: 'Нэрээр (А-Я)',
  level: 'Түвшнээр',
  seats: 'Сул суудлаар',
}
const hhmm = (iso) => formatTime(iso)
const addMin = (iso, m) => new Date(new Date(iso).getTime() + m * 60000).toISOString()

// "3 цагийн дараа", "45 минутын дараа", "2 өдрийн дараа"
function untilLabel(iso, now) {
  const m = Math.round((new Date(iso).getTime() - now) / 60000)
  if (m <= 0) return 'Эхэлсэн'
  if (m < 60) return `${m} минутын дараа`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} цагийн дараа`
  return `${Math.round(h / 24)} өдрийн дараа`
}

// Төрөл бүрийн хуваарийг нэгтгэнэ: ямар гаригт, хэдэн цагт, хэн заадаг
function summarize(type, sessions) {
  const days = new Set()
  const slots = {}
  const trainers = new Map()
  sessions.forEach((s) => {
    days.add(new Date(s.starts_at).getDay())
    const k = hhmm(s.starts_at)
    slots[k] = (slots[k] || 0) + 1
    if (s.trainers) trainers.set(s.trainers.id, s.trainers)
  })
  const main = Object.entries(slots).sort((a, b) => b[1] - a[1])[0]?.[0]
  const sample = main && sessions.find((s) => hhmm(s.starts_at) === main)
  return {
    type,
    sessions,
    trainers: [...trainers.values()],
    dayLabel: DOW_ORDER.filter((d) => days.has(d)).map((d) => DOW[d]).join(', '),
    timeLabel: sample ? `${main}–${hhmm(addMin(sample.starts_at, sample.duration_min || 60))}` : '',
  }
}

function Cover({ type }) {
  const logo = isLogo(type)
  return (
    <div className="relative aspect-[16/9] overflow-hidden" style={{ backgroundColor: logo ? logoBg(type) : typeTheme(type.name).deep }}>
      <img
        src={typeImage(type, 800)}
        alt=""
        draggable={false}
        loading="lazy"
        className={`h-full w-full transition duration-700 group-hover:scale-105 ${logo ? 'object-contain p-6' : 'object-cover'}`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink-900 shadow-soft">
        {LEVELS[type.level] || 'Бүх түвшин'}
      </span>
      <h2 className="absolute inset-x-4 bottom-3 truncate font-display text-2xl font-semibold text-white sm:text-3xl">{type.name}</h2>
    </div>
  )
}

function TypeCard({ info, minPrice, index, now }) {
  const { type, sessions, trainers, dayLabel, timeLabel } = info
  const [open, setOpen] = useState(false)
  const next = sessions.slice(0, 3)
  const first = sessions[0]
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: (index % 2) * 0.08, ease }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft transition-shadow hover:shadow-lift"
    >
      <Cover type={type} />

      <div className="flex flex-1 flex-col p-5">
        {first ? (
          <p className="flex items-center gap-2 text-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-ink-500">Дараагийн анги</span>
            <span className="font-bold text-ink-900">{untilLabel(first.starts_at, now)}</span>
          </p>
        ) : (
          <p className="text-sm text-ink-500">Одоогоор цаг товлогдоогүй</p>
        )}

        {type.description && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-600">{type.description}</p>}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {dayLabel && (
            <p className="inline-flex items-center gap-3 rounded-full bg-saffron-soft px-4 py-1.5 text-sm font-bold">
              <span className="text-saffron-deep">{dayLabel}</span>
              <span className="h-4 w-px bg-saffron-deep/30" aria-hidden="true" />
              <span className="text-ink-900">{timeLabel}</span>
            </p>
          )}
          {trainers.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {trainers.slice(0, 3).map((t) => (
                  <span key={t.id} className="h-8 w-8 overflow-hidden rounded-full bg-tenger-50 ring-2 ring-white" title={t.name}>
                    {t.photo_url
                      ? <img src={t.photo_url} alt={t.name} className="h-full w-full object-cover" loading="lazy" />
                      : <span className="flex h-full w-full items-center justify-center text-xs font-bold text-tenger-700">{t.name.charAt(0)}</span>}
                  </span>
                ))}
              </div>
              <span className="max-w-[10rem] truncate text-sm font-semibold text-ink-700">{trainers.map((t) => t.name).join(', ')}</span>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-ink-100 pt-4">
          {sessions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {next.map((s) => {
                const left = s.capacity - s.booked_count
                const full = left <= 0
                return (
                  <Link key={s.id} to={`/classes/${s.id}`} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${full ? 'border-ink-200 text-ink-400' : 'border-tenger-200 bg-tenger-50 text-tenger-700 hover:bg-tenger-100'}`}>
                    {relativeDay(s.starts_at)} {hhmm(s.starts_at)}
                    {full ? ' · дүүрсэн' : left <= 3 ? <span className="ml-1 text-saffron-deep">· {left} үлдсэн</span> : ''}
                  </Link>
                )
              })}
              {sessions.length > 3 && (
                <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="rounded-full px-3 py-1.5 text-sm font-bold text-tenger-700 hover:underline">
                  {open ? 'Хураах' : `Бүх цаг (${sessions.length})`}
                </button>
              )}
            </div>
          )}
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
                <ul className="mt-3 max-h-72 divide-y divide-ink-100 overflow-y-auto rounded-2xl border border-ink-100">
                  {sessions.map((s) => {
                    const left = s.capacity - s.booked_count
                    return (
                      <li key={s.id}>
                        <Link to={`/classes/${s.id}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-ink-50">
                          <span className="font-semibold text-ink-900">{relativeDay(s.starts_at)} · {hhmm(s.starts_at)}</span>
                          <span className={left <= 0 ? 'text-red-600' : 'text-ink-500'}>{left <= 0 ? 'Дүүрсэн' : `${left} суудал`}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <Link to="/plans" className="text-sm text-ink-500 hover:text-ink-800">
            Гишүүнчлэл <span className="font-display text-base font-semibold text-ink-900">{minPrice !== null ? `${formatMNT(minPrice)}-аас` : ''}</span>
          </Link>
          {first && (
            <Link to={`/classes/${first.id}`} className="btn-primary px-4 py-2">
              Бүртгүүлэх <Icon name="arrow" size={16} />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  )
}

// 7 хоногийн хуваарь: өнөөдрөөс эхэлсэн 7 өдрийн таб
function Schedule({ sessions, typeById }) {
  const days = useMemo(() => {
    const out = []
    const base = new Date()
    for (let i = 0; i < 7; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)
      out.push({ key: toDateKey(d), date: d, label: i === 0 ? 'Өнөөдөр' : i === 1 ? 'Маргааш' : DOW[d.getDay()] })
    }
    return out
  }, [])
  const byDay = useMemo(() => {
    const m = {}
    sessions.forEach((s) => { (m[toDateKey(new Date(s.starts_at))] ||= []).push(s) })
    return m
  }, [sessions])
  const firstWith = days.find((d) => byDay[d.key]?.length)?.key || days[0].key
  const [day, setDay] = useState(firstWith)
  const list = byDay[day] || []

  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2" role="tablist" aria-label="Өдөр сонгох">
        {days.map((d) => {
          const count = byDay[d.key]?.length || 0
          const active = d.key === day
          return (
            <button
              key={d.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setDay(d.key)}
              className={`relative rounded-2xl px-1 py-3 text-center transition ${active ? 'bg-ink-900 text-white shadow-lift' : 'border border-ink-100 bg-white text-ink-700 hover:border-ink-300'}`}
            >
              <span className={`block truncate text-[11px] font-bold sm:text-xs ${active ? 'text-white/70' : 'text-ink-500'}`}>{d.label}</span>
              <span className="mt-0.5 block font-display text-xl font-semibold sm:text-2xl">{d.date.getDate()}</span>
              <span className={`mt-1 block text-[11px] font-semibold ${active ? 'text-tenger-200' : count ? 'text-tenger-600' : 'text-ink-300'}`}>{count ? `${count} анги` : '—'}</span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={day} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease }} className="mt-5 space-y-2.5">
          {list.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-ink-200 p-10 text-center text-sm text-ink-500">Энэ өдөр тохирох анги алга. Өөр өдөр сонгоно уу.</p>
          ) : list.map((s) => <ClassRow key={s.id} cls={{ ...s, class_types: typeById[s.class_type_id] }} />)}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function Classes() {
  const [params, setParams] = useSearchParams()
  const typeParam = params.get('type') || ''
  const view = params.get('view') === 'schedule' ? 'schedule' : 'types'
  const [search, setSearch] = useState('')
  const [level, setLevel] = useState('')
  const [trainer, setTrainer] = useState('')
  const [sort, setSort] = useState('next')
  const [page, setPage] = useState(0)
  const [types, setTypes] = useState([])
  const [sessions, setSessions] = useState([])
  const [minPrice, setMinPrice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [now, setNow] = useState(() => Date.now())

  // шүүлтүүр, эрэмбэ өөрчлөгдөхөд эхний хуудас руу буцна
  useEffect(() => { setPage(0) }, [search, level, trainer, sort, typeParam])

  // "N цагийн дараа" бичиг минут тутам шинэчлэгдэнэ
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      const [t, c, p] = await Promise.all([
        supabase.from('class_types').select('id, name, description, level, image_url').order('id'),
        supabase.from('classes').select('id, class_type_id, starts_at, duration_min, capacity, booked_count, price, trainers(id, name, photo_url)').gte('starts_at', new Date().toISOString()).order('starts_at').limit(600),
        supabase.from('membership_plans').select('price').eq('is_active', true).order('price').limit(1),
      ])
      if (cancelled) return
      const err = t.error || c.error
      if (err) setError(err.message)
      else {
        setTypes(t.data || [])
        setSessions(c.data || [])
        setMinPrice(p.data?.[0]?.price ?? null)
      }
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [reloadKey])

  const typeById = useMemo(() => Object.fromEntries(types.map((t) => [t.id, t])), [types])

  const infos = useMemo(() => {
    const byType = {}
    sessions.forEach((s) => { (byType[s.class_type_id] ||= []).push(s) })
    // цагтай ангиуд эхэнд, дараа нь дараагийн цагаар нь эрэмбэлнэ
    return types.map((t) => summarize(t, byType[t.id] || [])).sort((a, b) => {
      const x = a.sessions[0]?.starts_at, y = b.sessions[0]?.starts_at
      if (x && y) return x < y ? -1 : 1
      return x ? -1 : y ? 1 : 0
    })
  }, [types, sessions])

  const allTrainers = useMemo(() => {
    const m = new Map()
    sessions.forEach((s) => s.trainers && m.set(s.trainers.id, s.trainers))
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [sessions])

  const q = search.trim().toLowerCase()
  const typeOk = (t) => {
    if (!t) return false
    if (typeParam && String(t.id) !== typeParam) return false
    if (q && !t.name.toLowerCase().includes(q)) return false
    if (level && t.level !== level) return false
    return true
  }
  const freeSeats = (i) => i.sessions.slice(0, 5).reduce((a, s) => a + Math.max(0, s.capacity - s.booked_count), 0)
  const shown = infos
    .filter((i) => typeOk(i.type) && (!trainer || i.trainers.some((t) => String(t.id) === trainer)))
    .sort((a, b) => {
      if (sort === 'name') return a.type.name.localeCompare(b.type.name)
      if (sort === 'level') return (LEVEL_RANK[a.type.level] ?? 9) - (LEVEL_RANK[b.type.level] ?? 9) || a.type.name.localeCompare(b.type.name)
      if (sort === 'seats') return freeSeats(b) - freeSeats(a)
      return 0 // infos аль хэдийн ойрын цагаар эрэмбэлэгдсэн
    })
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE))
  const curPage = Math.min(page, pageCount - 1)
  const paged = shown.slice(curPage * PAGE_SIZE, curPage * PAGE_SIZE + PAGE_SIZE)
  const shownSessions = sessions.filter((s) => typeOk(typeById[s.class_type_id]) && (!trainer || String(s.trainers?.id) === trainer))
  const hasFilters = Boolean(search || level || trainer || typeParam)
  const activeType = typeParam ? typeById[typeParam] : null

  const weekEnd = Date.now() + 7 * 86400000
  const weekCount = sessions.filter((s) => new Date(s.starts_at).getTime() < weekEnd).length

  function setView(v) {
    const p = new URLSearchParams(params)
    if (v === 'schedule') p.set('view', 'schedule'); else p.delete('view')
    setParams(p, { replace: true })
  }
  function clearType() {
    const p = new URLSearchParams(params)
    p.delete('type')
    setParams(p, { replace: true })
  }
  function reset() {
    setSearch(''); setLevel(''); setTrainer(''); setSort('next')
    setParams(view === 'schedule' ? { view: 'schedule' } : {}, { replace: true })
  }

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="ZenFlow Studio"
        title="Ангиуд"
        text="Йогоос CrossFit хүртэл. Төрлөө сонгох эсвэл 7 хоногийн хуваариас тохирох цагаа олоод шууд бүртгүүл."
        image={photoFor('crossfit', 1400)}
        stats={loading || error ? [] : [
          { v: types.length, l: 'Ангийн төрөл' },
          { v: weekCount, l: 'Энэ 7 хоногт' },
          { v: allTrainers.length, l: 'Дасгалжуулагч' },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4">
        <StickyBar>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex shrink-0 rounded-full border border-ink-200 bg-white p-1" role="tablist" aria-label="Харагдац">
              {[['types', 'Төрлөөр'], ['schedule', '7 хоногийн хуваарь']].map(([k, l]) => (
                <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)} className="relative rounded-full px-4 py-2 text-sm font-bold">
                  {view === k && <motion.span layoutId="cls-view" className="absolute inset-0 rounded-full bg-ink-900" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span className={`relative ${view === k ? 'text-white' : 'text-ink-600'}`}>{l}</span>
                </button>
              ))}
            </div>
            <div className="relative min-w-0 flex-1">
              <Icon name="search" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input aria-label="Ангийн нэрээр хайх" className="input rounded-full py-2.5 pl-11" placeholder="Ангийн нэрээр хайх" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
              {[['', 'Бүх түвшин'], ...Object.entries(LEVELS)].map(([k, v]) => (
                <button key={k || 'all'} type="button" onClick={() => setLevel(k)} className={`chip py-2 ${level === k ? 'chip-active' : ''}`}>{v}</button>
              ))}
              <select aria-label="Дасгалжуулагч" className="input w-auto shrink-0 rounded-full py-2 pr-8" value={trainer} onChange={(e) => setTrainer(e.target.value)}>
                <option value="">Бүх багш</option>
                {allTrainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              {view === 'types' && (
                <select aria-label="Эрэмбэлэх" className="input w-auto shrink-0 rounded-full py-2 pr-8" value={sort} onChange={(e) => setSort(e.target.value)}>
                  {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              )}
            </div>
          </div>
        </StickyBar>

        {(activeType || hasFilters) && !loading && (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            {activeType && (
              <button type="button" onClick={clearType} className="inline-flex items-center gap-1.5 rounded-full bg-tenger-600 px-3 py-1.5 font-bold text-white">
                {activeType.name} <Icon name="x" size={14} />
              </button>
            )}
            <span className="text-ink-500">{view === 'types' ? `${shown.length} анги олдлоо` : `${shownSessions.length} цаг олдлоо`}</span>
            <button type="button" onClick={reset} className="font-bold text-tenger-700 hover:underline">Шүүлтүүр цэвэрлэх</button>
          </div>
        )}

        <div className="mt-6">
          {loading ? <Spinner /> : error ? <ErrorBox message={error} onRetry={() => setReloadKey((k) => k + 1)} /> : view === 'schedule' ? (
            <Schedule key={`${typeParam}-${level}-${trainer}-${q}`} sessions={shownSessions} typeById={typeById} />
          ) : shown.length === 0 ? (
            <EmptyState title="Тохирох анги олдсонгүй" text="Шүүлтүүрээ өөрчлөөд үзнэ үү." action={hasFilters && <button className="btn-outline" onClick={reset}>Шүүлтүүр цэвэрлэх</button>} />
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                {paged.map((i, k) => <TypeCard key={i.type.id} info={i} minPrice={minPrice} index={k} now={now} />)}
              </div>
              <Pagination page={curPage} pageSize={PAGE_SIZE} total={shown.length} onChange={(p) => { setPage(p); window.scrollTo({ top: 300, behavior: 'smooth' }) }} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
