import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { eventParts } from '../lib/content'

// Огнооны тэмдэгтэй арга хэмжээний карт (ISM "Дурсамжит мөчүүд" загвар)
export default function EventCard({ event, index = 0 }) {
  const p = eventParts(event.event_date)
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
    >
      <Link to={`/events/${event.id}`} className="group block overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft">
        <div className="relative aspect-[16/11] overflow-hidden bg-ink-100">
          {event.cover_url && <img src={event.cover_url} alt={event.title} loading="lazy" draggable={false} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
          <div className="absolute left-4 top-4 rounded-2xl bg-white px-3 py-1.5 text-center shadow-soft">
            <p className="font-display text-2xl font-bold leading-none text-ink-900">{p.day}</p>
            <p className="mt-1 text-[11px] font-bold text-ink-500">{p.ym}</p>
          </div>
          <span className="absolute right-4 top-4 rounded-full bg-tenger-600 px-3 py-1 text-xs font-bold text-white">{event.category}</span>
        </div>
        <div className="p-5">
          <h3 className="font-display text-xl font-semibold text-ink-900">{event.title}</h3>
          <p className="mt-1.5 text-sm text-ink-500">{p.long}{event.location ? ` · ${event.location}` : ''}</p>
        </div>
      </Link>
    </motion.div>
  )
}
