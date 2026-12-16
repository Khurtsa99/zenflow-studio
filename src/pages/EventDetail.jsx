import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { eventParts, parseGallery } from '../lib/content'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'

export default function EventDetail() {
  const { id } = useParams()
  const [e, setE] = useState(null)
  const [others, setOthers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true); setError('')
    const [a, b] = await Promise.all([
      supabase.from('events').select('*').eq('id', id).maybeSingle(),
      supabase.from('events').select('id, title, event_date').neq('id', id).order('event_date', { ascending: false }).limit(5),
    ])
    if (a.error || b.error) setError((a.error || b.error).message)
    else { setE(a.data); setOthers(b.data || []) }
    setLoading(false)
  }
  useEffect(() => { load() }, [id])

  if (loading) return <div className="py-24"><Spinner /></div>
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorBox message={error} onRetry={load} /></div>
  if (!e) return <div className="mx-auto max-w-3xl px-4 py-24 text-center"><h1 className="font-display text-3xl font-semibold">Арга хэмжээ олдсонгүй</h1><Link to="/events" className="btn-primary mt-6">← Бүх арга хэмжээ</Link></div>

  const p = eventParts(e.event_date)
  const gallery = parseGallery(e.gallery)
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link to="/events" className="text-sm font-bold text-tenger-700 hover:underline">← Арга хэмжээ</Link>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <p className="mt-6 text-sm font-bold text-tenger-700">{e.category} · {p.long}{e.location ? ` · ${e.location}` : ''}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink-900 sm:text-5xl">{e.title}</h1>
        {e.description && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-600">{e.description}</p>}
        {e.cover_url && <img src={e.cover_url} alt={e.title} className="mt-8 aspect-[16/8] w-full rounded-[1.75rem] object-cover shadow-lift" />}
      </motion.div>

      {gallery.length > 1 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold text-ink-900">Зургийн цомог <span className="text-base font-normal text-ink-400">{gallery.length} зураг</span></h2>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
            {gallery.map((g, i) => (
              <motion.img key={g + i} src={g} alt={`${e.title} ${i + 1}`} loading="lazy" initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: (i % 3) * 0.08 }} className="aspect-[4/3] w-full rounded-2xl object-cover" />
            ))}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold text-ink-900">Бусад арга хэмжээ</h2>
          <div className="mt-4 flex flex-wrap gap-2">{others.map((o) => <Link key={o.id} to={`/events/${o.id}`} className="chip">{o.title}<span className="ml-2 font-normal text-ink-400">{eventParts(o.event_date).y}</span></Link>)}</div>
        </section>
      )}
    </div>
  )
}
