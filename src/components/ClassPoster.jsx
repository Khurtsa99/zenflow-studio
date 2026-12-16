import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LEVELS, formatMNT, formatTime, relativeDay } from '../lib/format'
import { typeImage } from '../lib/theme'

// Цагаан карт: дээр нь зураг, доор нь нэр, цаг, үлдсэн суудал. Grid дотор ашиглана.
export default function ClassPoster({ cls }) {
  const type = cls.class_types
  const left = cls.capacity - cls.booked_count
  const full = left <= 0

  return (
    <motion.div whileHover={{ y: -6 }} whileTap={{ scale: 0.985 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
      <Link to={`/classes/${cls.id}`} draggable={false} className="group block overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tenger-500">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img src={typeImage(type, 600)} alt="" draggable={false} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink-900 shadow-soft">{relativeDay(cls.starts_at)} · {formatTime(cls.starts_at)}</span>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate font-display text-lg font-semibold text-ink-900">{type?.name}</h3>
            <span className="shrink-0 rounded-full bg-tenger-50 px-2.5 py-0.5 text-xs font-bold text-tenger-700">{LEVELS[type?.level]}</span>
          </div>
          <p className="mt-0.5 text-sm text-ink-500">{cls.trainers?.name}</p>
          <div className="mt-3 flex items-center justify-between text-sm font-semibold">
            <span className={full ? 'text-red-600' : 'text-ink-700'}>{full ? 'Дүүрсэн' : `${left} суудал`}</span>
            <span className="text-tenger-700">{Number(cls.price) > 0 ? formatMNT(cls.price) : 'Багцад багтана'}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
