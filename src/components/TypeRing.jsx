import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, animate, motion, useAnimationFrame, useMotionValue, useMotionValueEvent, useReducedMotion } from 'framer-motion'
import Icon from './Icon'
import { LEVELS, formatTime, relativeDay } from '../lib/format'
import { typeImage } from '../lib/theme'

const ease = [0.22, 1, 0.36, 1]

// Фото болон лого төрлүүдийг ээлжлүүлж ring-д оруулна
function pickItems(types, max = 14) {
  const logos = types.filter((t) => (t.image_url || '').startsWith('/classes/'))
  const photos = types.filter((t) => !(t.image_url || '').startsWith('/classes/'))
  const out = []
  for (let i = 0; out.length < max && (i < logos.length || i < photos.length); i++) {
    if (photos[i]) out.push(photos[i])
    if (out.length < max && logos[i]) out.push(logos[i])
  }
  return out
}

function useW() {
  const [w, setW] = useState(() => (typeof window === 'undefined' ? 1280 : window.innerWidth))
  useEffect(() => {
    const f = () => setW(window.innerWidth)
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return w
}

// Автоматаар эргэдэг 3D бөгж: чирж эргүүлнэ, карт дээр дарж урд гаргана
export default function TypeRing({ types, nextByType = {} }) {
  const items = useMemo(() => pickItems(types), [types])
  const n = items.length
  const w = useW()
  const reduce = useReducedMotion()
  const cardW = w < 640 ? 118 : w < 1024 ? 150 : 170
  const cardH = Math.round(cardW * 1.3)
  const step = 360 / Math.max(n, 1)
  const radius = Math.round((cardW * 1.18) / (2 * Math.tan(Math.PI / Math.max(n, 3))))
  const angle = useMotionValue(0)
  const paused = useRef(false)
  const resume = useRef(null)
  const [active, setActive] = useState(0)

  useAnimationFrame((_, dt) => {
    if (!paused.current && !reduce) angle.set(angle.get() - dt * 0.009)
  })
  useMotionValueEvent(angle, 'change', (a) => {
    const i = ((Math.round(-a / step) % n) + n) % n
    setActive((p) => (p === i ? p : i))
  })

  function hold(ms = 3500) {
    paused.current = true
    clearTimeout(resume.current)
    resume.current = setTimeout(() => { paused.current = false }, ms)
  }
  useEffect(() => () => clearTimeout(resume.current), [])

  function focus(i) {
    hold(5000)
    const k = Math.round((angle.get() + i * step) / 360)
    animate(angle, -i * step + k * 360, { duration: 0.9, ease })
  }

  if (n === 0) return null
  const cur = items[active]
  const next = nextByType[cur.id]

  return (
    <section aria-label="Ангийн төрлүүд" className="relative overflow-hidden border-b border-ink-100">
      <AnimatePresence>
        <motion.img key={cur.id} src={typeImage(cur, 500)} alt="" aria-hidden="true" draggable={false}
          initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}
          className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-3xl" />
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-mist/70 via-mist/40 to-mist" />

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-10 sm:pt-14">
        <p className="text-sm font-bold text-tenger-700">ZenFlow Studio · Йога ба фитнес</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1.1] text-ink-900 sm:text-6xl">Бие, оюунаа <span className="text-tenger-600">нэг дор</span> хөгжүүл.</h1>
        <p className="mt-4 max-w-xl text-base text-ink-600 sm:text-lg">Йога, Pilates, HIIT, CrossFit, Boxing. Хүссэн ангидаа онлайнаар бүртгүүлж, QR кодоор ирцээ бүртгүүл.</p>

        {/* 3D бөгж */}
        <motion.div
          className="relative mx-auto mt-6 cursor-grab touch-pan-y select-none active:cursor-grabbing"
          style={{ height: cardH + 150, perspective: 1300 }}
          onPanStart={() => hold(4000)}
          onPan={(_, info) => { hold(4000); angle.set(angle.get() + info.delta.x * 0.35) }}
          onMouseEnter={() => { paused.current = true }}
          onMouseLeave={() => hold(600)}
        >
          <motion.div className="absolute left-1/2 top-1/2" style={{ width: 0, height: 0, transformStyle: 'preserve-3d', rotateX: -9, rotateY: angle }}>
            {items.map((t, i) => {
              const place = `rotateY(${i * step}deg) translateZ(${radius}px)`
              const box = { position: 'absolute', width: cardW, height: cardH, left: -cardW / 2, top: -cardH / 2, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }
              return (
                <Fragment key={t.id}>
                  <div role="button" tabIndex={0} aria-label={`${t.name} сонгох`} onClick={() => focus(i)} onKeyDown={(e) => { if (e.key === 'Enter') focus(i) }}
                    className="rounded-[1.4rem] bg-white p-2 shadow-lift" style={{ ...box, transform: place }}>
                    <img src={typeImage(t, 500)} alt="" draggable={false} className="w-full rounded-[1.1rem] object-cover" style={{ height: cardH - 54 }} />
                    <p className="truncate px-1 pt-2 text-center text-xs font-bold text-ink-900 sm:text-sm">{t.name}</p>
                  </div>
                  {/* Ард тал: бүдэг, бараан */}
                  <div className="overflow-hidden rounded-[1.4rem] bg-white/90 p-2" style={{ ...box, transform: `${place} rotateY(180deg)` }}>
                    <img src={typeImage(t, 300)} alt="" draggable={false} className="h-full w-full rounded-[1.1rem] object-cover opacity-60 blur-sm" />
                  </div>
                </Fragment>
              )
            })}
          </motion.div>
        </motion.div>

        <div className="mx-auto max-w-xl text-center">
          <AnimatePresence mode="wait">
            <motion.div key={cur.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease }}>
              <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-tenger-700 backdrop-blur">{LEVELS[cur.level] || 'Бүх түвшин'}{next ? ` · ${relativeDay(next.starts_at)} ${formatTime(next.starts_at)}` : ''}</span>
              <h2 className="mt-3 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">{cur.name}</h2>
              <p className="mt-2 line-clamp-2 text-base leading-relaxed text-ink-600">{cur.description}</p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link to={`/classes?type=${cur.id}`} className="btn-primary px-6 py-3 text-base">Хуваарь үзэх <Icon name="arrow" size={18} /></Link>
                <Link to="/classes" className="btn-outline bg-white/70 px-6 py-3 text-base backdrop-blur">Бүх анги</Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
