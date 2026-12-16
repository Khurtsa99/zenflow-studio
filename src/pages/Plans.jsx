import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { formatMNT } from '../lib/format'
import { photoFor } from '../lib/theme'
import Icon from '../components/Icon'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import QPayModal from '../components/QPayModal'

const ease = [0.22, 1, 0.36, 1]

// Багцын хугацаанд хэдэн удаа ирэх вэ (7 хоногт N удаа)
const visitsIn = (plan, perWeek) => Math.round((perWeek * plan.duration_days) / 7)
// 30 хоногт дүйцэх үнэ: өөр хугацаатай багцуудыг шударга харьцуулна
const monthly = (plan) => Math.round((Number(plan.price) * 30) / plan.duration_days)

// 7 хоногт N удаа ирэхэд багц бүрийн тооцоо
function evaluate(plans, perWeek) {
  const rows = plans.map((p) => {
    const need = visitsIn(p, perWeek)
    const covered = p.class_limit == null || p.class_limit >= need
    const used = p.class_limit == null ? need : Math.min(need, p.class_limit)
    return { plan: p, need, covered, perClass: used > 0 ? Math.round(Number(p.price) / used) : null, monthly: monthly(p) }
  })
  const ok = rows.filter((r) => r.covered).sort((a, b) => a.monthly - b.monthly)
  return { rows, best: ok[0] || null, runnerUp: ok[1] || null }
}

function Calculator({ plans, perWeek, setPerWeek, best, runnerUp }) {
  const saving = best && runnerUp ? runnerUp.monthly - best.monthly : 0
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease }}
      className="grid overflow-hidden rounded-[2rem] border border-ink-100 bg-white shadow-soft md:grid-cols-[1.1fr_1fr]"
    >
      <div className="p-7 sm:p-10">
        <p className="text-sm font-bold text-tenger-700">Багц сонгох тооцоолуур</p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900">7 хоногт хэдэн удаа ирэх вэ?</h2>
        <div className="mt-8 flex items-end gap-3">
          <span className="font-display text-7xl font-semibold leading-none text-ink-900 tabular-nums">{perWeek}</span>
          <span className="pb-2 text-lg font-semibold text-ink-500">удаа / 7 хоног</span>
        </div>
        <input
          type="range"
          min={1}
          max={7}
          step={1}
          value={perWeek}
          onChange={(e) => setPerWeek(Number(e.target.value))}
          aria-label="7 хоногт ирэх удаа"
          className="mt-6 w-full cursor-pointer accent-tenger-600"
        />
        <div className="mt-1 flex justify-between text-xs font-semibold text-ink-400">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <span key={n}>{n}</span>)}
        </div>
        <p className="mt-6 text-sm text-ink-500">30 хоногт ойролцоогоор <b className="text-ink-800">{Math.round((perWeek * 30) / 7)} анги</b>.</p>
      </div>

      <div className="relative bg-ink-900 p-7 text-white sm:p-10">
        <AnimatePresence mode="wait">
          {best ? (
            <motion.div key={`${best.plan.id}-${perWeek}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease }}>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Танд тохирох</p>
              <h3 className="mt-3 font-display text-3xl font-semibold">{best.plan.name}</h3>
              <p className="mt-1 text-white/65">{formatMNT(best.plan.price)} · {best.plan.duration_days} хоног</p>
              <dl className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/10 p-4">
                  <dt className="text-xs font-semibold text-white/60">Нэг ангийн үнэ</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">{best.perClass ? formatMNT(best.perClass) : '-'}</dd>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <dt className="text-xs font-semibold text-white/60">30 хоногт</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">{formatMNT(best.monthly)}</dd>
                </div>
              </dl>
              {saving > 0 && (
                <p className="mt-5 rounded-2xl bg-emerald-400/15 px-4 py-3 text-sm text-emerald-200">
                  «{runnerUp.plan.name}»-ээс сард <b className="text-white">{formatMNT(saving)}</b> хэмнэнэ.
                </p>
              )}
            </motion.div>
          ) : (
            <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-white/70">Энэ давтамжид тохирох багц алга.</motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  )
}

const FAQ = [
  ['Яаж төлөх вэ?', 'Багцаа сонгоод «QPay-ээр худалдан авах» товч дарахад QR код гарна. Хаан, Голомт, ХасБанк зэрэг дурын банкны апп-аар уншуулж төлнө.'],
  ['Гишүүнчлэл хэзээ идэвхжих вэ?', 'QPay-ээр төлбөр төлөгдмөгц багц автоматаар идэвхжинэ. QR код бүхий цонх төлөвөө өөрөө шалгаж, амжилтын хуудас руу шилжүүлнэ.'],
  ['Ангид яаж бүртгүүлэх вэ?', 'Ангиуд хэсгээс төрөл эсвэл 7 хоногийн хуваариас цагаа сонгоод «Бүртгүүлэх» товч дарна. Бүртгүүлэхэд идэвхтэй гишүүнчлэл шаардлагатай.'],
  ['Хязгаартай багцад анги хэрхэн тоологдох вэ?', 'Багцын хугацаанд бүртгүүлсэн анги бүр нэгээр тоологдоно. Цуцалсан захиалга тоонд орохгүй.'],
  ['Бүртгэлээ цуцалж болох уу?', 'Тийм. «Миний захиалга» хэсгээс ангийн бүртгэлээ цуцлахад суудал чөлөөлөгдөж, бусад хүн бүртгүүлэх боломжтой болно.'],
  ['Ирцийг хэрхэн бүртгэх вэ?', 'Захиалга бүр өөрийн QR кодтой. Ангид ирэхдээ кодоо үзүүлэхэд ирц бүртгэгдэнэ.'],
]

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="mx-auto mt-16 max-w-3xl">
      <h2 className="text-center font-display text-3xl font-semibold text-ink-900">Түгээмэл асуулт</h2>
      <div className="mt-8 divide-y divide-ink-100 rounded-3xl border border-ink-100 bg-white shadow-soft">
        {FAQ.map(([q, a], i) => {
          const on = open === i
          return (
            <div key={q}>
              <button type="button" onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
                <span className="font-semibold text-ink-900">{q}</span>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${on ? 'rotate-180 bg-ink-900 text-white' : 'bg-ink-50 text-ink-600'}`}><Icon name="chevron" size={16} /></span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease }} className="overflow-hidden">
                    <p className="px-6 pb-5 leading-relaxed text-ink-600">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function Plans() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [buyingId, setBuyingId] = useState(null)
  const [perWeek, setPerWeek] = useState(3)
  const [invoice, setInvoice] = useState(null)

  async function load() {
    setLoading(true)
    setError('')
    const { data, error: err } = await supabase.from('membership_plans').select('*').eq('is_active', true).order('price')
    if (err) setError(err.message)
    else setPlans(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function buy(plan) {
    if (!session) {
      toast('Эхлээд нэвтэрнэ үү')
      return navigate('/login', { state: { from: location } })
    }
    setBuyingId(plan.id)
    // Edge Function нь гишүүнчлэл ба төлбөрийг pending төлөвтэй үүсгээд QPay нэхэмжлэх (QR) буцаана
    const { data, error: err } = await supabase.functions.invoke('botxon-pay', { body: { action: 'create', plan_id: plan.id } })
    setBuyingId(null)
    if (err || data?.error || !data?.payment_id) {
      let msg = data?.error
      if (!msg && err?.context?.json) msg = (await err.context.json().catch(() => null))?.error
      return toast.error(msg || 'Нэхэмжлэх үүсгэхэд алдаа гарлаа. Дахин оролдоно уу.')
    }
    setInvoice(data)
  }

  const { rows, best, runnerUp } = useMemo(() => evaluate(plans, perWeek), [plans, perWeek])
  const rowById = Object.fromEntries(rows.map((r) => [r.plan.id, r]))

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Гишүүнчлэл"
        title="Өөрийн хэмнэлээ сонго"
        text="Онлайнаар төлөөд шууд идэвхжүүл. Дараа нь хүссэн ангидаа бүртгүүлж, QR кодоор ирцээ бүртгүүл."
        image={photoFor('strength', 1400)}
        stats={loading || error || plans.length === 0 ? [] : [
          { v: plans.length, l: 'Багц' },
          { v: formatMNT(Math.min(...plans.map(monthly))), l: '30 хоногт хамгийн бага' },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4">
        {loading ? <div className="py-16"><Spinner /></div> : error ? <div className="mt-8"><ErrorBox message={error} onRetry={load} /></div> : plans.length === 0 ? (
          <div className="mt-8"><EmptyState title="Багц байхгүй байна" text="Одоогоор худалдаалагдаж буй багц алга." /></div>
        ) : (
          <>
            <div className="mt-10">
              <Calculator plans={plans} perWeek={perWeek} setPerWeek={setPerWeek} best={best} runnerUp={runnerUp} />
            </div>

            <div className="mt-12 grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((p, i) => {
                const r = rowById[p.id]
                const featured = best?.plan.id === p.id
                return (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 26, delay: i * 0.06 }}
                    className={`relative flex flex-col rounded-4xl p-7 transition-colors duration-300 ${featured ? 'bg-ink-900 text-white shadow-lift ring-4 ring-saffron/40' : 'border border-ink-100 bg-white text-ink-900 shadow-soft'}`}
                  >
                    {featured && <span className="absolute -top-3 left-7 rounded-full bg-saffron px-3 py-1 text-xs font-bold text-ink-900">Танд тохирох</span>}
                    <h2 className="text-lg font-bold">{p.name}</h2>
                    <p className="mt-5 font-display text-4xl font-semibold">{formatMNT(p.price)}</p>
                    <p className={`mt-1 text-sm ${featured ? 'text-ink-300' : 'text-ink-500'}`}>{p.duration_days} хоногийн турш · 30 хоногт {formatMNT(r.monthly)}</p>

                    <ul className={`mt-6 flex-1 space-y-3 text-sm ${featured ? 'text-ink-200' : 'text-ink-700'}`}>
                      <li className="flex items-start gap-2"><Icon name="check" size={18} className={featured ? 'text-saffron' : 'text-tenger-600'} /> {p.class_limit ? `${p.class_limit} анги` : 'Хязгааргүй анги'}</li>
                      {r.perClass && r.covered && <li className="flex items-start gap-2"><Icon name="check" size={18} className={featured ? 'text-saffron' : 'text-tenger-600'} /> 7 хоногт {perWeek} удаа ирвэл нэг анги {formatMNT(r.perClass)}</li>}
                      {!r.covered && <li className="flex items-start gap-2 text-saffron-deep"><Icon name="alert" size={18} /> 7 хоногт {perWeek} удаа ирэхэд хүрэлцэхгүй ({r.need} анги хэрэгтэй)</li>}
                      <li className="flex items-start gap-2"><Icon name="check" size={18} className={featured ? 'text-saffron' : 'text-tenger-600'} /> QR кодоор ирц бүртгэнэ</li>
                      <li className="flex items-start gap-2"><Icon name="check" size={18} className={featured ? 'text-saffron' : 'text-tenger-600'} /> Бүртгэлээ хүссэн үедээ цуцална</li>
                    </ul>

                    <button className={`mt-8 w-full py-3 ${featured ? 'btn-saffron' : 'btn-primary'}`} disabled={buyingId !== null} onClick={() => buy(p)}>
                      {buyingId === p.id ? 'QR үүсгэж байна...' : 'QPay-ээр худалдан авах'}
                    </button>
                  </motion.div>
                )
              })}
            </div>

            {/* Харьцуулах хүснэгт */}
            <section className="mt-16">
              <h2 className="font-display text-3xl font-semibold text-ink-900">Багцуудыг харьцуулах</h2>
              <div className="mt-6 overflow-x-auto rounded-3xl border border-ink-100 bg-white shadow-soft">
                <table className="w-full min-w-[36rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink-100">
                      <th className="p-4 font-semibold text-ink-500" scope="col"><span className="sr-only">Үзүүлэлт</span></th>
                      {plans.map((p) => (
                        <th key={p.id} scope="col" className={`p-4 font-display text-base font-semibold ${best?.plan.id === p.id ? 'bg-saffron-soft text-ink-900' : 'text-ink-900'}`}>{p.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100">
                    {[
                      ['Үнэ', (p) => formatMNT(p.price)],
                      ['Хугацаа', (p) => `${p.duration_days} хоног`],
                      ['Ангийн тоо', (p) => (p.class_limit ? `${p.class_limit} анги` : 'Хязгааргүй')],
                      ['30 хоногт дүйцэх', (p) => formatMNT(rowById[p.id].monthly)],
                      [`7 хоногт ${perWeek} удаа ирвэл`, (p) => (rowById[p.id].covered ? `${formatMNT(rowById[p.id].perClass)} / анги` : 'Хүрэлцэхгүй')],
                      ['QR ирц', () => <Icon name="check" size={18} className="text-tenger-600" />],
                      ['Онлайн бүртгэл, цуцлалт', () => <Icon name="check" size={18} className="text-tenger-600" />],
                    ].map(([label, f]) => (
                      <tr key={label}>
                        <th scope="row" className="p-4 font-semibold text-ink-600">{label}</th>
                        {plans.map((p) => <td key={p.id} className={`p-4 font-semibold text-ink-900 ${best?.plan.id === p.id ? 'bg-saffron-soft/60' : ''}`}>{f(p)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <Faq />

            <div className="mt-14 flex flex-col items-center gap-3 text-center">
              <p className="text-ink-600">Аль ангид явахаа шийдээгүй байна уу?</p>
              <Link to="/classes?view=schedule" className="btn-outline px-6 py-3">7 хоногийн хуваарь үзэх <Icon name="arrow" size={16} /></Link>
            </div>
          </>
        )}

        <p className="mt-10 text-center text-sm text-ink-500">Төлбөрийг QPay-ээр бүх банкны апп-аар төлнө. Төлмөгц гишүүнчлэл автоматаар идэвхжинэ.</p>
        <QPayModal invoice={invoice} onClose={() => setInvoice(null)} />
      </div>
    </div>
  )
}
