import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from './Icon'
import { LEVELS, formatTime, relativeDay } from '../lib/format'
import { typeImage, typeKey } from '../lib/theme'

const ease = [0.22, 1, 0.36, 1]

const BLURB = {
  hatha: 'Удаан амьсгал, тогтвортой байрлал. Бие, оюун ухаанаа тайвшруулах анхан шатны йога.',
  vinyasa: 'Амьсгал, хөдөлгөөн хоёрыг зэрэгцүүлсэн урсгал дасгал. Уян хатан, тэнцвэртэй болно.',
  power: 'Хүч, тэсвэр шаарддаг эрчимтэй йога. Булчингаа чангалж, төвлөрлөө сайжруул.',
  hiit: 'Богино хугацаанд өндөр эрчимтэй интервал. Калори шатаах хамгийн хурдан арга.',
  pilates: 'Цөм булчин, зөв байрлал, хяналттай хөдөлгөөн. Нуруу, хэвлийд маш сайн.',
  crossfit: 'Өдрийн WOD: өргөлт, гимнастик, кардиог хослуулсан өндөр эрчимтэй бүлгийн дасгал.',
  boxing: 'Бокс, цохилтын техник, хөлийн хөдөлгөөн. Стресс гаргаж, тэсвэр нэмнэ.',
  strength: 'Kettlebell-ээр бүх биеийн хүч, тэсвэр. Дасгал бүр нэг жинтэй, олон үр дүнтэй.',
  mobility: 'Үе мөч, булчингийн уян хатан байдал. Дасгалын дараах сэргэлт, нуруу хүзүүнд.',
  jump: 'Скакалк, хөлийн хурд, зохицол. Кардио болон тэсвэрийг нэмнэ.',
}

function useSizes() {
  const [w, setW] = useState(() => (typeof window === 'undefined' ? 1280 : window.innerWidth))
  useEffect(() => {
    const f = () => setW(window.innerWidth)
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  if (w < 640) return { card: 150, gap: 128, stage: 250 }
  if (w < 1024) return { card: 190, gap: 190, stage: 290 }
  return { card: 220, gap: 240, stage: 330 }
}

// Хазайсан цагаан хүрээтэй картууд. Арын дэвсгэр нь идэвхтэй зургийн бүдэг хувилбар.
export default function TypeFan({ types, nextByType = {} }) {
  const [idx, setIdx] = useState(0)
  const { card, gap, stage } = useSizes()
  const n = types.length

  useEffect(() => { if (idx > n - 1) setIdx(Math.max(0, n - 1)) }, [n, idx])
  if (n === 0) return null

  const go = (i) => setIdx(Math.min(n - 1, Math.max(0, i)))
  const active = types[idx]
  const key = typeKey(active.name)
  const next = nextByType[active.id]

  function onKeyDown(e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1) }
  }

  return (
    <section aria-roledescription="carousel" aria-label="Ангийн төрлүүд" className="relative overflow-hidden border-b border-ink-100">
      {/* Идэвхтэй зургийн бүдэг арын дэвсгэр */}
      <AnimatePresence>
        <motion.img
          key={active.id}
          src={typeImage(active, 600)}
          alt=""
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-3xl"
        />
      </AnimatePresence>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-mist/70 via-mist/40 to-mist" />

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-10 sm:pt-14">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="max-w-2xl">
          <p className="text-sm font-bold text-tenger-700">ZenFlow Studio · Йога ба фитнес</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.1] text-ink-900 sm:text-6xl">
            Бие, оюунаа <span className="text-tenger-600">нэг дор</span> хөгжүүл.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
            Йога, Pilates, HIIT, CrossFit, Boxing. Хүссэн ангидаа онлайнаар бүртгүүлж, QR кодоор ирцээ бүртгүүл.
          </p>
        </motion.div>

        {/* Тоолуур ба сум */}
        <div className="mt-8 inline-flex items-center gap-3 rounded-full bg-white/90 py-1.5 pl-1.5 pr-5 shadow-soft">
          <button type="button" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Өмнөх" className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-100 bg-white transition hover:bg-ink-50 active:scale-95 disabled:opacity-40">
            <Icon name="arrow" size={16} className="rotate-180" />
          </button>
          <span className="min-w-[4.5rem] text-center font-display text-lg font-semibold text-ink-900">
            {String(idx + 1).padStart(2, '0')} <span className="text-ink-400">/ {String(n).padStart(2, '0')}</span>
          </span>
          <button type="button" onClick={() => go(idx + 1)} disabled={idx === n - 1} aria-label="Дараах" className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-100 bg-white transition hover:bg-ink-50 active:scale-95 disabled:opacity-40">
            <Icon name="arrow" size={16} />
          </button>
          <Link to="/classes" className="ml-1 text-sm font-bold text-tenger-700 hover:underline">Бүх анги →</Link>
        </div>

        {/* Карусель */}
        <div
          tabIndex={0}
          role="group"
          aria-label="Ангийн төрөл сонгох. Зүүн, баруун сумаар шилжинэ"
          onKeyDown={onKeyDown}
          className="relative select-none outline-none focus-visible:ring-2 focus-visible:ring-tenger-500"
          style={{ height: stage, touchAction: 'pan-y' }}
        >
          <motion.div
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            dragSnapToOrigin
            onDragEnd={(_, info) => {
              if (info.offset.x < -50 || info.velocity.x < -450) go(idx + 1)
              else if (info.offset.x > 50 || info.velocity.x > 450) go(idx - 1)
            }}
          >
            {types.map((t, i) => {
              const off = i - idx
              const abs = Math.abs(off)
              const visible = abs <= 2
              return (
                <motion.div
                  key={t.id}
                  role="button"
                  aria-label={`${t.name} сонгох`}
                  aria-current={off === 0}
                  onTap={() => go(i)}
                  initial={false}
                  animate={{
                    x: off * gap,
                    y: abs * 22,
                    rotate: off * 7,
                    scale: off === 0 ? 1.08 : Math.max(0.72, 0.94 - (abs - 1) * 0.12),
                    opacity: visible ? 1 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 230, damping: 26, mass: 0.9 }}
                  className="absolute left-1/2 top-1/2 rounded-[1.6rem] bg-white p-2.5 shadow-lift"
                  style={{ width: card, marginLeft: -card / 2, marginTop: -(card + 44) / 2, zIndex: 10 - abs, pointerEvents: visible ? 'auto' : 'none' }}
                >
                  <img src={typeImage(t, 600)} alt="" draggable={false} className="aspect-square w-full rounded-[1.2rem] object-cover" />
                  <p className="truncate px-1 pb-1 pt-2.5 text-center text-sm font-bold text-ink-900">{t.name}</p>
                </motion.div>
              )
            })}
          </motion.div>
        </div>

        {/* Гарчиг, тайлбар */}
        <div className="mx-auto mt-2 max-w-xl text-center">
          <AnimatePresence mode="wait">
            <motion.div key={active.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease }}>
              <span className="inline-block rounded-full bg-tenger-50 px-3 py-1 text-xs font-bold text-tenger-700">{LEVELS[active.level] || 'Бүх түвшин'}{next ? ` · ${relativeDay(next.starts_at)} ${formatTime(next.starts_at)}` : ''}</span>
              <h2 className="mt-3 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">{active.name}</h2>
              <p className="mt-2 text-base leading-relaxed text-ink-600">{active.description || BLURB[key]}</p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link to={`/classes?type=${active.id}`} className="btn-primary px-6 py-3 text-base">Хуваарь үзэх <Icon name="arrow" size={18} /></Link>
                {next && <Link to={`/classes/${next.id}`} className="btn-outline px-6 py-3 text-base">Дараагийн ангид бүртгүүл</Link>}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
