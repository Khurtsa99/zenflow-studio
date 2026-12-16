import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import TrainerCard from './TrainerCard'

// Хуудаслалттай карусель: сум, цэгүүд, автоматаар шилжинэ, чирч болно
export default function TrainerCarousel({ trainers }) {
  const [per, setPer] = useState(3)
  const [page, setPage] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const n = trainers.length
  const pages = Math.max(1, Math.ceil(n / per))

  useEffect(() => {
    const f = () => setPer(window.innerWidth < 640 ? 1 : window.innerWidth < 1024 ? 2 : 3)
    f()
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  useEffect(() => { if (page > pages - 1) setPage(pages - 1) }, [pages, page])
  useEffect(() => {
    if (paused || reduce || pages < 2) return
    const t = setInterval(() => setPage((p) => (p + 1) % pages), 5000)
    return () => clearInterval(t)
  }, [paused, reduce, pages])

  const go = (d) => setPage((p) => (p + d + pages) % pages)
  const offset = Math.min(page * per, Math.max(0, n - per))

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative">
        <div className="overflow-hidden px-1 py-3">
          <motion.div
            className="flex touch-pan-y"
            animate={{ x: `-${offset * (100 / per)}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 26 }}
            onPanEnd={(_, info) => { if (info.offset.x < -50) go(1); else if (info.offset.x > 50) go(-1) }}
          >
            {trainers.map((t, i) => (
              <div key={t.id} className="shrink-0 px-2.5" style={{ width: `${100 / per}%` }}>
                <TrainerCard trainer={t} index={i % per} still />
              </div>
            ))}
          </motion.div>
        </div>
        {pages > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Өмнөх" className="absolute -left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink-100 bg-white text-ink-800 shadow-soft transition hover:bg-tenger-50 md:flex">←</button>
            <button type="button" onClick={() => go(1)} aria-label="Дараах" className="absolute -right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink-100 bg-white text-ink-800 shadow-soft transition hover:bg-tenger-50 md:flex">→</button>
          </>
        )}
      </div>
      {pages > 1 && (
        <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Хуудас">
          {Array.from({ length: pages }).map((_, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === page} aria-label={`${i + 1}-р хуудас`} onClick={() => setPage(i)}
              className={`h-2 rounded-full transition-all duration-300 ${i === page ? 'w-8 bg-tenger-600' : 'w-2 bg-ink-200 hover:bg-ink-300'}`} />
          ))}
        </div>
      )}
    </div>
  )
}
