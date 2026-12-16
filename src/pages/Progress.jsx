import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'
import { typeImage, typeTheme } from '../lib/theme'

const ease = [0.22, 1, 0.36, 1]
const WEEK_MS = 7 * 86400000

// Даваа гаригаас эхэлсэн долоо хоногийн эхлэл
function weekStart(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return x.getTime()
}

function readGoal() {
  try {
    const v = Number(localStorage.getItem('zenflow-weekly-goal'))
    return v >= 1 && v <= 7 ? v : 3
  } catch {
    return 3
  }
}

const BADGES = [
  { id: 'first', title: 'Эхний алхам', text: 'Эхний ангидаа ирсэн', need: (s) => [s.total, 1] },
  { id: 'five', title: '5 анги', text: '5 анги дүүргэсэн', need: (s) => [s.total, 5] },
  { id: 'ten', title: '10 анги', text: '10 анги дүүргэсэн', need: (s) => [s.total, 10] },
  { id: 'streak3', title: '3 долоо хоног', text: '3 долоо хоног дараалан ирсэн', need: (s) => [s.bestStreak, 3] },
  { id: 'explorer', title: 'Судлаач', text: '3 өөр төрлийн анги туршсан', need: (s) => [s.typeCount, 3] },
]

function Ring({ value, goal }) {
  const r = 70
  const c = 2 * Math.PI * r
  const pct = Math.min(1, value / goal)
  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44" role="img" aria-label={`Энэ долоо хоногт ${value} / ${goal} анги`}>
      <circle cx="90" cy="90" r={r} fill="none" stroke="#E7ECF4" strokeWidth="16" />
      <motion.circle
        cx="90" cy="90" r={r} fill="none" stroke={pct >= 1 ? '#F4B63F' : '#1D5BD8'} strokeWidth="16" strokeLinecap="round"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }}
        transition={{ duration: 1.1, ease }} transform="rotate(-90 90 90)"
      />
      <text x="90" y="92" textAnchor="middle" className="fill-ink-900 font-display" style={{ fontSize: 40, fontWeight: 600 }}>{value}/{goal}</text>
      <text x="90" y="118" textAnchor="middle" className="fill-ink-500" style={{ fontSize: 12, fontWeight: 700 }}>энэ долоо хоног</text>
    </svg>
  )
}

export default function Progress() {
  const { user, profile } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [goal, setGoal] = useState(readGoal)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const { data, error: err } = await supabase
      .from('bookings')
      .select('id, status, classes(starts_at, class_types(name))')
      .eq('user_id', user.id)
    if (err) setError(err.message)
    else setRows(data || [])
    setLoading(false)
  }, [user.id])

  useEffect(() => { load() }, [load])

  function changeGoal(v) {
    setGoal(v)
    try { localStorage.setItem('zenflow-weekly-goal', String(v)) } catch { /* хадгалах боломжгүй бол алгасна */ }
  }

  const stats = useMemo(() => {
    const done = rows.filter((r) => r.status === 'attended' && r.classes)
    const thisWeek = weekStart(new Date())
    const perWeek = new Map()
    const perType = new Map()
    done.forEach((r) => {
      const w = weekStart(r.classes.starts_at)
      perWeek.set(w, (perWeek.get(w) || 0) + 1)
      const name = r.classes.class_types?.name || 'Бусад'
      perType.set(name, (perType.get(name) || 0) + 1)
    })

    // Одоогийн дараалал: энэ долоо хоногт ирээгүй бол өнгөрсөн долоо хоногоос тоолно
    let cur = 0
    let w = perWeek.has(thisWeek) ? thisWeek : thisWeek - WEEK_MS
    while (perWeek.has(w)) { cur++; w -= WEEK_MS }

    // Хамгийн урт дараалал
    const keys = [...perWeek.keys()].sort((a, b) => a - b)
    let best = 0
    let run = 0
    keys.forEach((k, i) => {
      run = i > 0 && k - keys[i - 1] === WEEK_MS ? run + 1 : 1
      best = Math.max(best, run)
    })

    const weeks = Array.from({ length: 8 }, (_, i) => {
      const ws = thisWeek - (7 - i) * WEEK_MS
      const d = new Date(ws)
      return { ws, count: perWeek.get(ws) || 0, label: `${d.getMonth() + 1}/${d.getDate()}` }
    })
    const fav = [...perType.entries()].sort((a, b) => b[1] - a[1])[0]
    const upcoming = rows.filter((r) => r.status === 'booked' && r.classes && new Date(r.classes.starts_at) > new Date()).length

    return { total: done.length, week: perWeek.get(thisWeek) || 0, streak: cur, bestStreak: best, typeCount: perType.size, fav, weeks, upcoming }
  }, [rows])

  const maxBar = Math.max(1, ...stats.weeks.map((w) => w.count))
  const name = (profile?.full_name || '').split(' ')[0]
  const favTheme = stats.fav ? typeTheme(stats.fav[0]) : null

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-sm font-bold text-tenger-700">{name ? `${name}, ` : ''}чиний явц</p>
      <h1 className="mt-1 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Миний прогресс</h1>

      {loading ? <Spinner /> : error ? <div className="mt-6"><ErrorBox message={error} onRetry={load} /></div> : (
        <>
          {stats.total === 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="mt-6 rounded-3xl border border-dashed border-ink-200 bg-white p-5 text-sm text-ink-600">
              Ирцээ бүртгүүлсэн анги хараахан алга. Ангид бүртгүүлээд, студид ирж QR кодоо уншуулахад прогресс энд харагдана.
              {' '}<Link to="/classes" className="font-semibold text-tenger-700 underline">Ангийн хуваарь үзэх</Link>
            </motion.div>
          )}

          <div className="mt-8 grid gap-5 md:grid-cols-[auto_1fr]">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="card flex flex-col items-center p-6">
              <Ring value={stats.week} goal={goal} />
              <p className="mt-2 text-sm font-semibold text-ink-700">Долоо хоногийн зорилго</p>
              <div className="mt-3 flex gap-1.5" role="group" aria-label="Долоо хоногийн зорилго сонгох">
                {[1, 2, 3, 4, 5, 6, 7].map((g) => (
                  <button key={g} type="button" onClick={() => changeGoal(g)} aria-pressed={g === goal} className={`h-8 w-8 rounded-full text-sm font-bold transition active:scale-90 ${g === goal ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-600 hover:bg-ink-200'}`}>{g}</button>
                ))}
              </div>
              {stats.week >= goal && <p className="mt-3 rounded-full bg-saffron-soft px-3 py-1 text-xs font-bold text-saffron-deep">Зорилгоо биелүүллээ</p>}
            </motion.div>

            <div className="grid gap-5 sm:grid-cols-3">
              {[
                { label: 'Нийт анги', value: stats.total, hint: 'ирцтэй' },
                { label: 'Дараалсан долоо хоног', value: stats.streak, hint: `хамгийн урт ${stats.bestStreak}` },
                { label: 'Удахгүй', value: stats.upcoming, hint: 'бүртгэлтэй анги' },
              ].map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08 * (i + 1), ease }} className="card flex flex-col justify-between p-5">
                  <p className="text-sm font-semibold text-ink-500">{s.label}</p>
                  <p className="mt-6 font-display text-5xl font-semibold text-ink-900">{s.value}</p>
                  <p className="mt-1 text-xs text-ink-500">{s.hint}</p>
                </motion.div>
              ))}

              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35, ease }} className="card p-5 sm:col-span-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink-700">Сүүлийн 8 долоо хоног</p>
                  <p className="text-xs text-ink-500">ирцтэй анги</p>
                </div>
                <div className="mt-4 flex h-32 items-end gap-2" role="img" aria-label="Долоо хоног бүрийн ирцийн график">
                  {stats.weeks.map((w, i) => (
                    <div key={w.ws} className="flex flex-1 flex-col items-center justify-end gap-1">
                      <span className="text-xs font-bold text-ink-700">{w.count || ''}</span>
                      <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(6, (w.count / maxBar) * 84)}px` }} transition={{ duration: 0.7, delay: 0.4 + i * 0.05, ease }} className={`w-full rounded-t-xl ${i === 7 ? 'bg-tenger-600' : 'bg-tenger-200'}`} />
                      <span className="text-[10px] text-ink-500">{w.label}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-[1fr_1.4fr]">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease }} className="relative overflow-hidden rounded-4xl p-6" style={{ backgroundColor: favTheme?.bg || '#E7ECF4', color: favTheme?.fg || '#0E1B33' }}>
              <p className="text-sm font-bold opacity-70">Дуртай төрөл</p>
              <p className="mt-2 font-display text-2xl font-semibold">{stats.fav ? stats.fav[0] : 'Одоохондоо алга'}</p>
              {stats.fav && <p className="text-sm font-semibold opacity-70">{stats.fav[1]} удаа ирсэн</p>}
              {stats.fav && <img src={typeImage({ name: stats.fav[0] }, 700)} alt="" className="mt-3 h-40 w-full rounded-3xl object-cover" loading="lazy" />}
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3, ease }} className="card p-6">
              <p className="text-sm font-semibold text-ink-700">Амжилтууд</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {BADGES.map((b) => {
                  const [have, need] = b.need(stats)
                  const ok = have >= need
                  return (
                    <li key={b.id} className={`rounded-2xl border p-4 ${ok ? 'border-saffron bg-saffron-soft' : 'border-ink-100 bg-ink-50'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className={`font-bold ${ok ? 'text-saffron-deep' : 'text-ink-600'}`}>{b.title}</p>
                        <span className={`text-xs font-bold ${ok ? 'text-saffron-deep' : 'text-ink-500'}`}>{Math.min(have, need)}/{need}</span>
                      </div>
                      <p className="mt-1 text-xs text-ink-500">{b.text}</p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white" aria-hidden="true">
                        <div className={`h-full rounded-full ${ok ? 'bg-saffron' : 'bg-tenger-500'}`} style={{ width: `${Math.min(100, (have / need) * 100)}%` }} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </motion.div>
          </div>
        </>
      )}
    </div>
  )
}
