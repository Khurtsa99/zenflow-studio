import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { typeTheme } from '../lib/theme'
import Icon from '../components/Icon'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'
import PageHero, { StickyBar } from '../components/PageHero'

const ease = [0.22, 1, 0.36, 1]
const splitSpec = (s) => String(s || '').split(/[,/·]/).map((x) => x.trim()).filter(Boolean)

// Том босоо хөрөг карт: hover хийхэд чиглэл, туршлага доороос гарна
function PortraitCard({ t, index }) {
  const th = typeTheme(t.specialty || t.name)
  const specs = splitSpec(t.specialty)
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5, delay: Math.min(index, 8) * 0.04, ease }}
    >
      <Link to={`/trainers/${t.id}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-ink-900 shadow-soft outline-none focus-visible:ring-4 focus-visible:ring-tenger-300">
        {t.photo_url ? (
          <img src={t.photo_url} alt={t.name} loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: `linear-gradient(160deg, ${th.soft}, ${th.deep})` }}>
            <span className="font-display text-8xl font-semibold text-white/90">{t.name.charAt(0)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
        {t.experience_years ? (
          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink-900 backdrop-blur">{t.experience_years}+ жил</span>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 className="font-display text-2xl font-semibold text-white">{t.name}</h3>
          <p className="mt-0.5 truncate text-sm font-semibold text-white/75">{t.title || specs[0] || 'Дасгалжуулагч'}</p>
          <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100">
            <div className="overflow-hidden">
              {specs.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {specs.slice(0, 3).map((s) => <span key={s} className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{s}</span>)}
                </div>
              )}
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-white">Профайл үзэх <Icon name="arrow" size={16} /></p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default function Trainers() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [spec, setSpec] = useState('')

  async function load() {
    setLoading(true); setError('')
    const { data, error: err } = await supabase.from('trainers').select('*').order('experience_years', { ascending: false, nullsFirst: false })
    if (err) setError(err.message); else setRows(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  // хамгийн олон багштай чиглэлүүд эхэнд
  const specs = useMemo(() => {
    const m = {}
    rows.forEach((t) => splitSpec(t.specialty).forEach((s) => { m[s] = (m[s] || 0) + 1 }))
    return Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8)
  }, [rows])

  const needle = q.trim().toLowerCase()
  const list = rows.filter((t) =>
    (!spec || splitSpec(t.specialty).includes(spec)) &&
    (!needle || `${t.name} ${t.specialty || ''} ${t.title || ''}`.toLowerCase().includes(needle)))
  const totalYears = rows.reduce((a, t) => a + (Number(t.experience_years) || 0), 0)
  const heroPhoto = rows.find((t) => t.photo_url)?.photo_url

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Манай баг"
        title="Багш нар"
        text="Сертификаттай, туршлагатай дасгалжуулагчид. Өөрт тохирох багшаа олоод ангид нь бүртгүүл."
        image={heroPhoto ? heroPhoto.replace(/w=\d+&h=\d+/, 'w=1200&h=900') : undefined}
        stats={loading || error ? [] : [
          { v: rows.length, l: 'Дасгалжуулагч' },
          ...(totalYears ? [{ v: `${totalYears}+`, l: 'Нийт жилийн туршлага' }] : []),
          { v: specs.length, l: 'Чиглэл' },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4">
        <StickyBar>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative md:w-72">
              <Icon name="search" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input className="input rounded-full py-2.5 pl-11" aria-label="Багш хайх" placeholder="Нэр, чиглэлээр хайх" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
              <button type="button" onClick={() => setSpec('')} className={`chip py-2 ${spec === '' ? 'chip-active' : ''}`}>Бүгд</button>
              {specs.map(([s, n]) => (
                <button key={s} type="button" onClick={() => setSpec(spec === s ? '' : s)} className={`chip py-2 ${spec === s ? 'chip-active' : ''}`}>
                  {s} <span className={`ml-1.5 text-xs ${spec === s ? 'text-white/70' : 'text-ink-400'}`}>{n}</span>
                </button>
              ))}
            </div>
          </div>
        </StickyBar>

        <div className="mt-8">
          {loading ? <Spinner /> : error ? <ErrorBox message={error} onRetry={load} /> : list.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-10 text-center">
              <p className="text-sm text-ink-500">Тохирох багш олдсонгүй.</p>
              <button type="button" onClick={() => { setQ(''); setSpec('') }} className="btn-outline mt-4">Шүүлтүүр цэвэрлэх</button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              <AnimatePresence>
                {list.map((t, i) => <PortraitCard key={t.id} t={t} index={i} />)}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[1.75rem] border border-ink-100 bg-white p-8 shadow-soft sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink-900">Та дасгалжуулагч уу?</h2>
            <p className="mt-1 text-ink-600">Бүртгэл үүсгээд Данс хэсгээс багш болох хүсэлтээ илгээгээрэй.</p>
          </div>
          <Link to="/account" className="btn-primary px-6 py-3">Хүсэлт илгээх <Icon name="arrow" size={16} /></Link>
        </div>
      </div>
    </div>
  )
}
