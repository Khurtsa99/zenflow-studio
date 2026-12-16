import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LEVELS } from '../lib/format'
import { isLogo, logoBg, typeImage, typeTheme } from '../lib/theme'

const ease = [0.22, 1, 0.36, 1]
const isLight = (t) => logoBg(t) !== '#0A0A0A'

// Нэг багана: идэвхгүй үед нарийн, идэвхтэй үед өргөн сунаж дэлгэрэнгүй гарна
function Panel({ t, i, open, onOpen }) {
  const th = typeTheme(t.name)
  const logo = isLogo(t)
  const light = logo && isLight(t)
  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={open}
      aria-label={t.name}
      onMouseEnter={onOpen}
      onFocus={onOpen}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen()}
      style={{ backgroundColor: logo ? logoBg(t) : th.deep, flexGrow: open ? 6 : 1 }}
      className={`group relative min-w-0 shrink-0 cursor-pointer overflow-hidden rounded-[1.6rem] outline-none transition-[flex-grow,height] duration-700 lg:h-auto lg:shrink lg:basis-0 ${open ? 'h-[22rem]' : 'h-[4.5rem]'} ease-[cubic-bezier(.22,1,.36,1)] focus-visible:ring-4 focus-visible:ring-tenger-300`}
    >
      <img
        src={typeImage(t, 900)}
        alt=""
        draggable={false}
        className={`absolute inset-0 h-full w-full transition-transform duration-[1200ms] ease-out ${logo ? (open ? 'object-contain px-6 pb-36 pt-6 sm:pb-40' : 'object-cover') : 'object-cover'} ${open ? 'scale-100' : logo ? 'scale-150' : 'scale-110'}`}
      />
      {/* харанхуйлах давхарга */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${open ? 'opacity-100' : 'opacity-80'}`}
        style={{ background: open
          ? (logo ? 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.85) 100%)' : 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,.75) 100%)')
          : (light ? 'linear-gradient(180deg, rgba(0,0,0,.15), rgba(0,0,0,.55))' : 'linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.65))') }} />

      {/* хаалттай үед: дугаар + босоо нэр */}
      <div className={`absolute inset-0 flex flex-row items-center gap-3 px-5 transition-opacity duration-300 lg:flex-col lg:items-center lg:justify-between lg:px-0 lg:py-6 ${open ? 'pointer-events-none opacity-0' : 'opacity-100 delay-200'}`}>
        <span className="font-display text-sm font-semibold text-white/70">{String(i + 1).padStart(2, '0')}</span>
        <span className="truncate font-display text-lg font-semibold text-white lg:[writing-mode:vertical-rl] lg:rotate-180 lg:text-xl">{t.name}</span>
        <span className="hidden h-2 w-2 rounded-full lg:block" style={{ backgroundColor: th.accent }} />
      </div>

      {/* нээлттэй үед: дэлгэрэнгүй */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.25, ease } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-semibold text-white/70">{String(i + 1).padStart(2, '0')}</span>
                {LEVELS[t.level] && (
                  <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: th.accent, color: th.fg }}>
                    {LEVELS[t.level]}
                  </span>
                )}
              </div>
              <h3 className="mt-2 truncate font-display text-3xl font-semibold text-white sm:text-4xl">{t.name}</h3>
              {t.description && <p className="mt-2 line-clamp-2 max-w-md text-sm text-white/80">{t.description}</p>}
            </div>
            <Link
              to={`/classes?type=${t.id}`}
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink-900 shadow-lift transition hover:-translate-y-0.5"
            >
              Хуваарь →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ClassPanels({ items, total }) {
  const [active, setActive] = useState(0)
  return (
    <section className="mx-auto mt-24 max-w-6xl px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.7, ease }}
        className="mb-8 flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-tenger-600">Бүх анги, бүх баг</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-ink-900 sm:text-5xl">Өөрт тохирсон ангиа ол</h2>
        </div>
        <Link to="/classes" className="btn-teal px-6 py-3">Бүх {total} анги үзэх →</Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.8, ease, delay: 0.1 }}
        className="flex flex-col gap-2 lg:h-[32rem] lg:flex-row lg:gap-3"
      >
        {items.map((t, i) => (
          <Panel key={t.id} t={t} i={i} open={i === active} onOpen={() => setActive(i)} />
        ))}
      </motion.div>
    </section>
  )
}
