import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { LEVELS } from '../lib/format'
import { typeImage } from '../lib/theme'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const PER = 0.105          // нэг ангид оноогдох scroll-ийн хэмжээ
const START = 0.03

// Нэг карт голд нь байрлаж, scroll-ээр зөөлөн солигдоно (хажуу тийш гүйхгүй)
function Slide({ t, i, n, p }) {
  const c = START + (i + 0.5) * PER
  const opacity = useTransform(p, (v) => clamp(1 - (Math.abs(v - c) - PER * 0.2) / (PER * 0.4)))
  const y = useTransform(p, (v) => (v - c) / PER * -46)
  const scale = useTransform(p, (v) => 1 - clamp(Math.abs(v - c) / PER) * 0.1)
  const filter = useTransform(p, (v) => `blur(${(clamp((Math.abs(v - c) - PER * 0.2) / (PER * 0.6)) * 10).toFixed(1)}px)`)
  return (
    <motion.div style={{ opacity, y, scale, filter }} className="absolute inset-0 flex items-center justify-center" aria-hidden={false}>
      <div className="w-full max-w-[22rem] rounded-[1.8rem] border border-white bg-white p-3 shadow-[0_30px_80px_rgba(31,48,73,.25)]">
        <img src={typeImage(t, 700)} alt={t.name} draggable={false} className="aspect-[4/5] w-full rounded-[1.4rem] object-cover" />
        <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-3">
          <p className="truncate font-display text-lg font-semibold text-ink-900">{t.name}</p>
          <span className="shrink-0 rounded-full bg-tenger-50 px-3 py-1 text-xs font-bold text-tenger-700">{LEVELS[t.level] || ''}</span>
        </div>
      </div>
    </motion.div>
  )
}

export default function ScrollStack({ items, others, total }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 })
  const [active, setActive] = useState(0)
  const [end, setEnd] = useState(false)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setEnd(v > 0.9))
  useMotionValueEvent(p, 'change', (v) => {
    const a = clamp(Math.floor((v - START) / PER), 0, items.length - 1)
    setActive((x) => (x === a ? x : a))
  })
  // төгсгөлийн шилжилт: spring-гүй, шууд scroll-той уялдана (буцаж scroll хийхэд гацахгүй)
  const endOpacity = useTransform(scrollYProgress, [0.86, 0.95], [0, 1])
  const endY = useTransform(scrollYProgress, [0.86, 0.95], [24, 0])
  const mainOpacity = useTransform(scrollYProgress, [0.82, 0.92], [1, 0])
  const cur = items[active]
  const collage = useMemo(() => others.slice(0, 12), [others])
  const height = `calc(100vh - 4rem + ${items.length * 520 + 900}px)`

  return (
    <section ref={ref} style={{ height }} className="relative mt-20">
      <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-hidden border-y border-ink-100 bg-gradient-to-br from-white via-tenger-50 to-tenger-100">
        <AnimatePresence>
          <motion.img key={cur.id} src={typeImage(cur, 500)} alt="" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 0.35 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}
            className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-3xl" />
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(255,255,255,.7),transparent_65%)]" />

        <motion.div style={{ opacity: mainOpacity }} className="relative z-10 mx-auto grid h-full max-w-6xl items-center gap-6 px-4 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <div className="pt-4 lg:pt-0">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-tenger-600">Бүх анги, бүх баг</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-ink-900 sm:text-5xl">Өөрт тохирсон ангиа ол</h2>
            <ol className="mt-6 hidden space-y-1 lg:block">
              {items.map((t, i) => (
                <li key={t.id} className={`flex items-center gap-4 rounded-2xl px-4 py-2.5 transition-all duration-500 ${i === active ? 'bg-tenger-600 shadow-lift' : 'opacity-70'}`}>
                  <span className={`w-7 font-display text-sm font-semibold ${i === active ? 'text-tenger-200' : 'text-ink-500'}`}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={`font-display text-xl ${i === active ? 'font-semibold text-white' : 'text-ink-700'}`}>{t.name}</span>
                  {i === active && <Link to={`/classes?type=${t.id}`} className="ml-auto text-sm font-bold text-white hover:underline">Хуваарь →</Link>}
                </li>
              ))}
            </ol>
          </div>
          <div className="relative h-[min(24rem,44vh)] mb-14 lg:h-[34rem]">
            {items.map((t, i) => <Slide key={t.id} t={t} i={i} n={items.length} p={p} />)}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4 lg:hidden">
            <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/70 bg-white/80 py-2 pl-5 pr-2 shadow-soft backdrop-blur">
              <span className="font-display text-sm font-semibold text-ink-500">{String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
              <span className="max-w-[38vw] truncate text-sm font-bold text-ink-900">{cur.name}</span>
              <Link to={`/classes?type=${cur.id}`} className="rounded-full bg-tenger-600 px-4 py-2 text-sm font-bold text-white">Хуваарь →</Link>
            </div>
          </div>
        </motion.div>

        {/* төгсгөл: зөөлөн шилжиж бүх ангитай танилцах */}
        <motion.div style={{ opacity: endOpacity }} className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-white/50">
          <div className="absolute inset-0 grid grid-cols-3 gap-3 p-4 opacity-40 blur-[3px] sm:grid-cols-4 lg:grid-cols-6">
            {collage.map((t) => <img key={t.id} src={typeImage(t, 300)} alt="" className="h-full min-h-0 w-full rounded-2xl object-cover" />)}
          </div>
        </motion.div>
        <motion.div style={{ opacity: endOpacity, y: endY }} className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4">
          <div style={{ pointerEvents: end ? 'auto' : 'none' }} className="max-w-xl rounded-[2rem] border border-white bg-white/75 p-8 text-center shadow-lift backdrop-blur-xl sm:p-10">
            <p className="text-sm font-bold text-tenger-600">{total} төрлийн анги</p>
            <h3 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Бүх ангитай танилцах</h3>
            <p className="mt-3 text-ink-600">Йога, CrossFit багууд, Boxing, Hyrox. Бүх ангийн цаг, багш, үнийг нэг дор үз.</p>
            <Link to="/classes" className="btn-teal mt-6 px-8 py-3 text-base">Бүх анги үзэх →</Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
