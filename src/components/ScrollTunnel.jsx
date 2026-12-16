import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { LEVELS } from '../lib/format'
import { typeImage } from '../lib/theme'

const D = 520            // картуудын хоорондох гүн
const T = 8.97 * D        // камерын нийт хөдөлгөөн
const SPEED = { left: 1, right: 1.18 } // хоёр тал өөр хурдтай
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

function Card3D({ t, i, p, X, cardW }) {
  const side = i % 2 === 0 ? -1 : 1
  const sp = side < 0 ? SPEED.left : SPEED.right
  const transform = useTransform(p, (pv) => {
    const u = (-i * D + pv * T * sp) / D
    let x = 0, rot = 0
    if (u < 0) { const k = clamp(-u / 1.7); x = side * X * k; rot = -side * 62 * k }
    else { const k = clamp(u / 1.1); x = side * X * 1.7 * k; rot = -side * 55 * k }
    return `translate(-50%,-50%) translate3d(${x}px, ${u < 0 ? clamp(-u / 4) * -30 : 0}px, ${u * D}px) rotateY(${rot}deg)`
  })
  const opacity = useTransform(p, (pv) => {
    const u = (-i * D + pv * T * sp) / D
    return u < 0 ? clamp(1 - (-u - 2.6) / 1.6) : clamp(1 - u / 1.05)
  })
  const filter = useTransform(p, (pv) => {
    const u = (-i * D + pv * T * sp) / D
    return `blur(${(u < 0 ? clamp(-u - 0.6, 0, 3) * 2 : 0).toFixed(1)}px)`
  })
  return (
    <motion.div style={{ transform, opacity, filter, width: cardW, willChange: 'transform' }} className="absolute left-1/2 top-[44%] rounded-[1.6rem] bg-white p-2.5 shadow-lift">
      <img src={typeImage(t, 600)} alt={t.name} draggable={false} className="aspect-[4/5] w-full rounded-[1.2rem] object-cover" />
      <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
        <p className="truncate font-display text-base font-semibold text-ink-900">{t.name}</p>
        <span className="shrink-0 rounded-full bg-tenger-50 px-2.5 py-0.5 text-[11px] font-bold text-tenger-700">{LEVELS[t.level] || ''}</span>
      </div>
    </motion.div>
  )
}

// Scroll хийхэд картууд 3D коридороор нисч ирнэ. Төгсгөлд нь бүх ангитай танилцах хэсэг гарна.
export default function ScrollTunnel({ items, others, total }) {
  const [vw, setVw] = useState(() => (typeof window === 'undefined' ? 1280 : window.innerWidth))
  useEffect(() => {
    const f = () => setVw(window.innerWidth)
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 24, mass: 0.5 })
  const [active, setActive] = useState(0)
  const [end, setEnd] = useState(false)
  useMotionValueEvent(p, 'change', (pv) => {
    let best = 0, bd = 1e9
    items.forEach((_, i) => { const sp = i % 2 === 0 ? SPEED.left : SPEED.right; const d = Math.abs(-i * D + pv * T * sp); if (d < bd) { bd = d; best = i } })
    setActive((a) => (a === best ? a : best))
    setEnd(pv > 0.9)
  })
  const endOpacity = useTransform(p, [0.84, 0.95], [0, 1])
  const cur = items[active] || items[0]
  const cardW = vw < 640 ? Math.min(vw * 0.62, 250) : 290
  const X = vw < 640 ? vw * 0.34 : Math.min(vw * 0.3, 380)
  const collage = useMemo(() => others.slice(0, 12), [others])

  return (
    <section ref={ref} style={{ height: 'calc(100vh - 4rem + 4600px)' }} className="relative mt-20">
      <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-hidden border-y border-ink-100 bg-mist">
        {/* идэвхтэй ангийн бүдэг арын зураг */}
        <AnimatePresence>
          <motion.img key={cur.id} src={typeImage(cur, 500)} alt="" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 0.45 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}
            className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-3xl" />
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-mist/80 via-mist/30 to-mist/90" />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6">
          <p className="text-sm font-bold text-tenger-700">Бүх анги, бүх баг</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-ink-900 sm:text-5xl">Өөрт тохирсон ангиа ол</h2>
        </div>

        {/* 3D коридор */}
        <div className="absolute inset-x-0 bottom-0 top-24" style={{ perspective: 1100, perspectiveOrigin: '50% 40%' }}>
          <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
            {items.map((t, i) => <Card3D key={t.id} t={t} i={i} p={p} X={X} cardW={cardW} />)}
          </div>
        </div>

        {/* идэвхтэй ангийн мэдээлэл */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-4">
          <AnimatePresence mode="wait">
            {!end && (
              <motion.div key={cur.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/60 bg-white/75 py-2 pl-5 pr-2 shadow-soft backdrop-blur">
                <span className="font-display text-sm font-semibold text-ink-500">{String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
                <span className="max-w-[40vw] truncate text-sm font-bold text-ink-900">{cur.name}</span>
                <Link to={`/classes?type=${cur.id}`} className="rounded-full bg-tenger-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-tenger-700">Хуваарь →</Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* төгсгөл: бүх ангитай танилцах */}
        <motion.div style={{ opacity: endOpacity, pointerEvents: end ? 'auto' : 'none' }} className="absolute inset-0 z-20 flex items-center justify-center bg-mist/50 backdrop-blur-md">
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 gap-3 p-4 opacity-40 blur-[3px] sm:grid-cols-4 lg:grid-cols-6">
            {collage.map((t) => <img key={t.id} src={typeImage(t, 300)} alt="" className="h-full min-h-0 w-full rounded-2xl object-cover" />)}
          </div>
          <div className="relative mx-4 max-w-xl rounded-[2rem] border border-white/70 bg-white/70 p-8 text-center shadow-lift backdrop-blur-xl sm:p-10">
            <p className="text-sm font-bold text-tenger-700">{total} төрлийн анги</p>
            <h3 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Бүх ангитай танилцах</h3>
            <p className="mt-3 text-ink-600">Йога, CrossFit багууд, Boxing, Hyrox. Бүх ангийн цаг, багш, үнийг нэг дор үз.</p>
            <Link to="/classes" className="btn-teal mt-6 px-8 py-3 text-base">Бүх анги үзэх →</Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
