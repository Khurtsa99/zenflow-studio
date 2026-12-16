import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { photoFor } from '../lib/theme'

const SLIDES = [
  { name: 'Hatha Yoga', tag: 'Йога', text: 'Тайван хэмнэл, тогтвортой бие.' },
  { name: 'Boxing Fit', tag: 'Boxing', text: 'Хүч, хурд, зөв техник.' },
  { name: 'HIIT', tag: 'HIIT', text: 'Богино хугацаанд өндөр үр дүн.' },
  { name: 'Vinyasa Flow', tag: 'Vinyasa', text: 'Амьсгал, хөдөлгөөн нэг урсгалд.' },
  { name: 'Mobility & Stretch', tag: 'Mobility', text: 'Уян хатан, гэмтэлгүй бие.' },
]

// Нэвтрэх, бүртгүүлэх хуудасны нийтлэг бүтэц: зүүн талд автоматаар эргэх зурагт карусель, баруун талд маягт
export default function AuthShell({ title, subtitle, children, footer }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 4800)
    return () => clearInterval(id)
  }, [])
  const s = SLIDES[i]
  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink-900 lg:block">
        <AnimatePresence mode="sync">
          <motion.img
            key={s.name}
            src={photoFor(s.name, 1400)}
            alt=""
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.1 }, scale: { duration: 6, ease: 'linear' } }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/30 to-ink-900/20" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-tenger-300">ZenFlow Studio</p>
          <AnimatePresence mode="wait">
            <motion.div key={s.name} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5 }}>
              <p className="mt-4 font-display text-4xl font-semibold leading-tight">{s.tag}</p>
              <p className="mt-2 max-w-sm text-white/80">{s.text}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex gap-2">
            {SLIDES.map((x, k) => (
              <button key={x.name} type="button" aria-label={x.tag} onClick={() => setI(k)} className="h-1 overflow-hidden rounded-full bg-white/25 transition-all" style={{ width: k === i ? 56 : 24 }}>
                {k === i && <motion.span key={i} initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 4.8, ease: 'linear' }} className="block h-full bg-tenger-300" />}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <div className="flex items-center justify-center px-4 py-10 sm:px-10">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="w-full max-w-md">
          <Link to="/" className="text-sm font-bold text-tenger-700 hover:underline">← Нүүр хуудас</Link>
          <h1 className="mt-4 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">{title}</h1>
          <p className="mt-2 text-ink-600">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <p className="mt-6 text-sm text-ink-600">{footer}</p>
        </motion.div>
      </div>
    </div>
  )
}
