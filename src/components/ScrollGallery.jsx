import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { photoFor, typeTheme } from '../lib/theme'

// Босоо шударахад зургууд хажуу тийш гүйдэг (sticky + scroll-linked). Утсан дээр энгийн swipe мөр болно.
export default function ScrollGallery({ types }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })
  const x = useTransform(p, [0, 1], ['2%', `-${Math.max(0, types.length - 2.2) * 24}%`])
  const bar = useTransform(p, [0, 1], ['0%', '100%'])

  if (!types.length) return null
  return (
    <section ref={ref} aria-label="Бүх төрлийн ангиуд" className="relative hidden md:block" style={{ height: `${Math.max(2, types.length) * 42}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-8 flex w-full max-w-6xl items-end justify-between px-4">
          <div>
            <p className="text-sm font-bold text-tenger-700">Шударч үз</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-5xl">Бүх төрлийн анги</h2>
          </div>
          <div className="hidden h-px w-40 bg-ink-200 sm:block">
            <motion.div className="h-px bg-ink-900" style={{ width: bar }} />
          </div>
        </div>
        <motion.div style={{ x }} className="flex gap-6 pl-[max(1rem,calc((100vw-72rem)/2))]">
          {types.map((t, i) => {
            const th = typeTheme(t.name)
            return (
              <Link key={t.id} to={`/classes?type=${t.id}`} className="group relative block h-[52vh] w-[24%] min-w-[260px] shrink-0 overflow-hidden rounded-[2rem]" style={{ backgroundColor: th.bg }}>
                <img src={photoFor(t.name, 800)} alt="" draggable={false} loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                <span className="absolute left-5 top-5 font-display text-sm font-semibold text-white/80">{String(i + 1).padStart(2, '0')}</span>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="font-display text-2xl font-semibold text-white">{t.name}</h3>
                  <p className="mt-1 text-sm text-white/75 opacity-0 transition-opacity duration-300 group-hover:opacity-100">Хуваарийг үзэх →</p>
                </div>
              </Link>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
