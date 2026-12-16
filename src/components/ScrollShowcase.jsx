import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { typeImage } from '../lib/theme'

const LEVEL = { beginner: 'Эхлэгч', intermediate: 'Дунд', advanced: 'Ахисан' }

// Босоо scroll хийхэд картууд хажуу тийш гүйнэ (sticky + scroll-linked)
export default function ScrollShowcase({ types }) {
  const ref = useRef(null)
  const trackRef = useRef(null)
  const [dist, setDist] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.4 })
  const x = useTransform(smooth, [0, 1], [0, -dist])
  const bar = useTransform(smooth, [0, 1], ['0%', '100%'])

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return
      setDist(Math.max(0, trackRef.current.scrollWidth - window.innerWidth + 48))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [types])

  return (
    <section ref={ref} style={{ height: `calc(100vh - 4rem + ${dist}px)` }} className="relative mt-20">
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-center overflow-hidden bg-ink-900 text-white">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-tenger-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-saffron/20 blur-3xl" />
        <div className="relative mx-auto mb-4 w-full max-w-6xl px-4">
          <p className="text-sm font-bold text-tenger-300">Бүх анги, бүх баг</p>
          <h2 className="mt-2 font-display text-3xl font-semibold sm:text-5xl">Өөрт тохирсон ангиа ол</h2>
          <p className="mt-2 hidden text-sm text-white/60 sm:block">Доош гүйлгэхэд картууд хажуу тийш хөдөлнө.</p>
        </div>
        <motion.div ref={trackRef} style={{ x }} className="relative flex w-max gap-5 pl-4 pr-12 sm:pl-[max(1rem,calc((100vw-72rem)/2+1rem))]">
          {types.map((t, i) => {
            return (
              <Link key={t.id} to={`/classes?type=${t.id}`} className="group relative block w-[72vw] shrink-0 overflow-hidden rounded-[1.75rem] bg-white sm:w-[340px]">
                <div className="relative h-[52vh] w-full overflow-hidden">
                  <img src={typeImage(t, 700)} alt={t.name} loading="lazy" draggable={false} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 font-display text-xs font-semibold text-ink-900 backdrop-blur">{String(i + 1).padStart(2, '0')}</span>
                  <span className="absolute right-4 top-4 rounded-full bg-tenger-600 px-3 py-1 text-xs font-bold text-white">{LEVEL[t.level] || t.level}</span>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-2xl font-semibold text-white">{t.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-white/75">{t.description}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-white transition group-hover:gap-2">Хуваарь харах <span aria-hidden>→</span></span>
                  </div>
                </div>
              </Link>
            )
          })}
        </motion.div>
        <div className="relative mx-auto mt-8 w-full max-w-6xl px-4">
          <div className="h-1 overflow-hidden rounded-full bg-white/15"><motion.div style={{ width: bar }} className="h-full rounded-full bg-tenger-400" /></div>
        </div>
      </div>
    </section>
  )
}
