import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { dayLabel, formatTime, formatDateTime } from '../../lib/format'
import Spinner from '../../components/Spinner'
import ErrorBox from '../../components/ErrorBox'

const STATUS = { booked: 'Бүртгэлтэй', attended: 'Ирсэн', cancelled: 'Цуцалсан' }


// Багш өөрийн анги нээх, засах, устгах
function ClassManager({ me, onChanged }) {
  const [types, setTypes] = useState([])
  const [mine, setMine] = useState([])
  const [form, setForm] = useState({ class_type_id: '', starts_at: '', duration_min: 60, capacity: 15, price: 0 })
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [t, c] = await Promise.all([
      supabase.from('class_types').select('id, name').order('name'),
      supabase.from('classes').select('id, starts_at, duration_min, capacity, price, booked_count, class_types(name)').eq('trainer_id', me.id).gte('starts_at', new Date().toISOString()).order('starts_at'),
    ])
    setTypes(t.data || []); setMine(c.data || [])
  }, [me.id])
  useEffect(() => { load() }, [load])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const toLocal = (iso) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16) }

  async function submit(e) {
    e.preventDefault()
    if (!form.class_type_id) return toast.error('Ангийн төрлөө сонгоно уу')
    if (!form.starts_at || new Date(form.starts_at) <= new Date()) return toast.error('Эхлэх цаг ирээдүйд байх ёстой')
    if (+form.capacity < 1 || +form.duration_min < 10) return toast.error('Багтаамж, үргэлжлэх хугацаа буруу байна')
    setBusy(true)
    const row = { class_type_id: +form.class_type_id, starts_at: new Date(form.starts_at).toISOString(), duration_min: +form.duration_min, capacity: +form.capacity, price: +form.price || 0 }
    const q = editing ? supabase.from('classes').update(row).eq('id', editing) : supabase.from('classes').insert({ ...row, trainer_id: me.id })
    const { error: err } = await q
    setBusy(false)
    if (err) return toast.error(err.message)
    toast.success(editing ? 'Анги шинэчлэгдлээ' : 'Шинэ анги нээгдлээ')
    setEditing(null); setForm({ ...form, starts_at: '' })
    load(); onChanged()
  }

  function edit(c) {
    const t = types.find((x) => x.name === c.class_types?.name)
    setEditing(c.id)
    setForm({ class_type_id: t ? String(t.id) : '', starts_at: toLocal(c.starts_at), duration_min: c.duration_min, capacity: c.capacity, price: c.price })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function remove(c) {
    if (c.booked_count > 0) return toast.error('Бүртгэлтэй ангийг устгах боломжгүй')
    if (!window.confirm('Энэ ангийг устгах уу?')) return
    const { error: err } = await supabase.from('classes').delete().eq('id', c.id)
    if (err) return toast.error(err.message)
    toast.success('Устгагдлаа'); load(); onChanged()
  }

  return (
    <section className="mt-10 rounded-3xl border border-ink-100 bg-white p-6 shadow-soft">
      <h2 className="font-display text-xl font-semibold text-ink-900">{editing ? 'Анги засах' : 'Шинэ анги нээх'}</h2>
      <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="ct">Ангийн төрөл</label>
          <select id="ct" className="input py-3" value={form.class_type_id} onChange={set('class_type_id')}>
            <option value="">Сонгох...</option>
            {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div><label className="label" htmlFor="st">Эхлэх цаг</label><input id="st" type="datetime-local" className="input py-3" value={form.starts_at} onChange={set('starts_at')} /></div>
        <div><label className="label" htmlFor="du">Үргэлжлэх (минут)</label><input id="du" type="number" min="10" className="input py-3" value={form.duration_min} onChange={set('duration_min')} /></div>
        <div><label className="label" htmlFor="ca">Багтаамж</label><input id="ca" type="number" min="1" className="input py-3" value={form.capacity} onChange={set('capacity')} /></div>
        <div><label className="label" htmlFor="pr">Үнэ (₮, 0 = багцад багтсан)</label><input id="pr" type="number" min="0" className="input py-3" value={form.price} onChange={set('price')} /></div>
        <div className="flex gap-2 sm:col-span-2">
          <button className="btn-teal px-6 py-2.5" disabled={busy}>{busy ? '...' : editing ? 'Хадгалах' : 'Анги нээх'}</button>
          {editing && <button type="button" className="btn-outline px-6 py-2.5" onClick={() => { setEditing(null); setForm({ ...form, starts_at: '' }) }}>Болих</button>}
        </div>
      </form>

      <h3 className="mt-8 font-display text-lg font-semibold text-ink-900">Миний ирэх ангиуд ({mine.length})</h3>
      {mine.length === 0 ? <p className="mt-3 text-sm text-ink-500">Одоогоор анги нээгээгүй байна.</p> : (
        <ul className="mt-3 divide-y divide-ink-100 rounded-2xl border border-ink-100">
          {mine.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <span><b className="text-ink-900">{c.class_types?.name}</b><span className="ml-2 text-sm text-ink-500">{formatDateTime(c.starts_at)} · {c.booked_count}/{c.capacity}</span></span>
              <span className="flex gap-2">
                <button type="button" className="text-sm font-bold text-tenger-700 hover:underline" onClick={() => edit(c)}>Засах</button>
                <button type="button" className="text-sm font-bold text-red-600 hover:underline" onClick={() => remove(c)}>Устгах</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function TrainerDashboard() {
  const { user, profile } = useAuth()
  const [me, setMe] = useState(null)
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    const t = await supabase.from('trainers').select('*').eq('user_id', user.id).maybeSingle()
    if (t.error) { setError(t.error.message); setLoading(false); return }
    setMe(t.data)
    if (t.data) {
      const start = new Date(); start.setHours(0, 0, 0, 0)
      const end = new Date(start); end.setDate(end.getDate() + 8)
      const c = await supabase.from('classes')
        .select('id, starts_at, capacity, booked_count, class_types(name), bookings(id, status, qr_code, profiles(full_name, email))')
        .eq('trainer_id', t.data.id).gte('starts_at', start.toISOString()).lt('starts_at', end.toISOString()).order('starts_at')
      if (c.error) setError(c.error.message); else setClasses(c.data || [])
    }
    setLoading(false)
  }, [user.id])
  useEffect(() => { load() }, [load])

  async function checkIn(qr) {
    setBusy(qr)
    const { error: err } = await supabase.rpc('check_in', { p_qr: qr })
    setBusy('')
    if (err) return toast.error(err.message)
    toast.success('Ирц бүртгэгдлээ')
    load()
  }

  if (loading) return <div className="py-24"><Spinner /></div>
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorBox message={error} onRetry={load} /></div>

  if (!me) return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Багшийн самбар</h1>
      <p className="mt-4 text-ink-600">Таны бүртгэл ({profile?.email}) дасгалжуулагчийн профайлтай холбогдоогүй байна. Админ таны багшийн хүсэлтийг баталсны дараа энд самбар нээгдэнэ.</p>
    </div>
  )

  const total = classes.reduce((s, c) => s + c.bookings.filter((b) => b.status !== 'cancelled').length, 0)
  const attended = classes.reduce((s, c) => s + c.bookings.filter((b) => b.status === 'attended').length, 0)

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-tenger-700">Багшийн самбар</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Сайн байна уу, {me.name}</h1>
        </div>
        <Link to={`/trainers/${me.id}`} className="btn-outline">Миний профайл →</Link>
      </motion.div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[{ l: 'Ирэх 7 хоногийн анги', v: classes.length }, { l: 'Нийт бүртгэл', v: total }, { l: 'Ирсэн', v: attended }].map((x) => (
          <div key={x.l} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft"><p className="font-display text-2xl font-semibold text-ink-900">{x.v}</p><p className="text-xs font-semibold text-ink-500">{x.l}</p></div>
        ))}
      </div>

      <ClassManager me={me} onChanged={load} />

      <h2 className="mt-12 font-display text-xl font-semibold text-ink-900">Ирэх 7 хоногийн ирц</h2>
      {classes.length === 0 ? <p className="mt-4 rounded-3xl border border-dashed border-ink-200 p-10 text-center text-sm text-ink-500">Ирэх 7 хоногт таны анги товлогдоогүй байна.</p> : (
        <div className="mt-4 space-y-5">
          {classes.map((c) => {
            const list = c.bookings.filter((b) => b.status !== 'cancelled')
            return (
              <motion.section key={c.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-ink-50 px-5 py-3">
                  <h2 className="font-display text-lg font-semibold text-ink-900">{c.class_types?.name}</h2>
                  <p className="text-sm font-semibold text-ink-600">{dayLabel(c.starts_at)} · {formatTime(c.starts_at)} · {list.length}/{c.capacity} суудал</p>
                </div>
                {list.length === 0 ? <p className="px-5 py-4 text-sm text-ink-500">Бүртгэл алга.</p> : (
                  <ul className="divide-y divide-ink-100">
                    {list.map((b) => (
                      <li key={b.id} className="flex items-center justify-between gap-3 px-5 py-3">
                        <span><span className="font-semibold text-ink-900">{b.profiles?.full_name || b.profiles?.email || 'Гишүүн'}</span><span className="ml-2 text-xs text-ink-400">{STATUS[b.status]}</span></span>
                        {b.status === 'attended' ? <span className="badge bg-tenger-50 text-tenger-700">✓ Ирсэн</span> : (
                          <button type="button" className="btn-teal px-4 py-1.5 text-sm" disabled={busy === b.qr_code} onClick={() => checkIn(b.qr_code)}>{busy === b.qr_code ? '...' : 'Ирсэнээр тэмдэглэх'}</button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.section>
            )
          })}
        </div>
      )}
    </div>
  )
}
