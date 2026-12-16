import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { parseCerts } from '../lib/content'
import { dayLabel, formatTime } from '../lib/format'
import { typeImage } from '../lib/theme'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'

const reveal = (i = 0) => ({ initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-40px' }, transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] } })

export default function TrainerDetail() {
  const { id } = useParams()
  const [t, setT] = useState(null)
  const [sessions, setSessions] = useState([])
  const [others, setOthers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true); setError('')
    const [a, b, c] = await Promise.all([
      supabase.from('trainers').select('*').eq('id', id).maybeSingle(),
      supabase.from('classes').select('id, starts_at, class_types(id, name, image_url)').eq('trainer_id', id).gte('starts_at', new Date().toISOString()).order('starts_at').limit(60),
      supabase.from('trainers').select('id, name, title, specialty').neq('id', id).order('name').limit(8),
    ])
    const err = a.error || b.error || c.error
    if (err) setError(err.message)
    else { setT(a.data); setSessions(b.data || []); setOthers(c.data || []) }
    setLoading(false)
  }
  useEffect(() => { load() }, [id])

  if (loading) return <div className="py-24"><Spinner /></div>
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorBox message={error} onRetry={load} /></div>
  if (!t) return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold">Багш олдсонгүй</h1>
      <Link to="/trainers" className="btn-primary mt-6">← Бүх багш</Link>
    </div>
  )

  const types = []
  sessions.forEach((s) => { if (s.class_types && !types.find((x) => x.id === s.class_types.id)) types.push(s.class_types) })
  const certs = parseCerts(t.certifications)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/trainers" className="text-sm font-bold text-tenger-700 hover:underline">← Багш нар</Link>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mt-6 grid items-center gap-8 md:grid-cols-[280px_1fr]">
        <div className="mx-auto h-56 w-56 overflow-hidden rounded-full bg-tenger-50 shadow-lift ring-8 ring-white md:h-64 md:w-64">
          {t.photo_url ? <img src={t.photo_url} alt={t.name} className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center font-display text-7xl text-tenger-700">{t.name.charAt(0)}</span>}
        </div>
        <div>
          <p className="text-sm font-bold text-tenger-700">ZenFlow Studio · Дасгалжуулагч</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink-900 sm:text-5xl">{t.name}</h1>
          {t.title && <p className="mt-2 text-lg font-semibold text-ink-700">{t.title}</p>}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { l: 'Туршлага', v: t.experience_years ? `${t.experience_years} жил` : '-' },
              { l: 'Чиглэл', v: t.specialty || '-' },
              { l: 'Имэйл', v: t.email || '-' },
            ].map((x) => (
              <div key={x.l} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-400">{x.l}</p>
                <p className="mt-1 break-words text-sm font-semibold text-ink-900">{x.v}</p>
              </div>
            ))}
          </div>
          {t.bio && <p className="mt-6 max-w-2xl leading-relaxed text-ink-600">{t.bio}</p>}
        </div>
      </motion.div>

      {types.length > 0 && (
        <motion.section {...reveal()} className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-ink-900">Заадаг ангиуд</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {types.map((ty) => (
              <Link key={ty.id} to={`/classes?type=${ty.id}`} className="group overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-soft">
                <div className="aspect-[4/3] overflow-hidden bg-ink-100"><img src={typeImage(ty, 500)} alt={ty.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
                <p className="p-3 text-sm font-bold text-ink-900">{ty.name}</p>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <motion.section {...reveal()}>
          <h2 className="font-display text-2xl font-semibold text-ink-900">Сертификат, боловсрол</h2>
          {certs.length === 0 ? <p className="mt-4 text-sm text-ink-500">Мэдээлэл оруулаагүй байна.</p> : (
            <ol className="mt-5 space-y-4 border-l-2 border-tenger-100 pl-6">
              {certs.map((c, i) => (
                <motion.li key={i} {...reveal(i)} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-tenger-600 ring-4 ring-white" />
                  {c.year && <p className="font-display text-sm font-semibold text-tenger-700">{c.year}</p>}
                  <p className="font-semibold text-ink-900">{c.title}</p>
                </motion.li>
              ))}
            </ol>
          )}
        </motion.section>

        <motion.section {...reveal(1)}>
          <h2 className="font-display text-2xl font-semibold text-ink-900">Ирэх ангиуд</h2>
          {sessions.length === 0 ? <p className="mt-4 text-sm text-ink-500">Одоогоор товлогдсон анги алга.</p> : (
            <ul className="mt-5 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-soft">
              {sessions.slice(0, 8).map((s) => (
                <li key={s.id}>
                  <Link to={`/classes/${s.id}`} className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-tenger-50">
                    <span className="font-semibold text-ink-900">{s.class_types?.name}</span>
                    <span className="text-sm text-ink-500">{dayLabel(s.starts_at)} · {formatTime(s.starts_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </motion.section>
      </div>

      {others.length > 0 && (
        <motion.section {...reveal()} className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-ink-900">Бусад багш нар</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {others.map((o) => <Link key={o.id} to={`/trainers/${o.id}`} className="chip">{o.name}<span className="ml-2 font-normal text-ink-400">{o.title || o.specialty}</span></Link>)}
          </div>
        </motion.section>
      )}
    </div>
  )
}
