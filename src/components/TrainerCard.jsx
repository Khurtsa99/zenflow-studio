import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

// Дугуй зурагтай цагаан карт. Дарвал багшийн профайл руу очно.
export default function TrainerCard({ trainer, index = 0, still = false }) {
  return (
    <motion.div
      initial={still ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="h-full"
    >
      <Link to={`/trainers/${trainer.id}`} draggable={false} className="group block h-full rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-soft transition-shadow hover:shadow-lift">
        <div className="mx-auto h-28 w-28 overflow-hidden rounded-full bg-tenger-50 shadow-soft ring-4 ring-white">
          {trainer.photo_url
            ? <img src={trainer.photo_url} alt={trainer.name} draggable={false} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
            : <span className="flex h-full w-full items-center justify-center font-display text-4xl font-semibold text-tenger-700">{trainer.name.charAt(0)}</span>}
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-ink-900">{trainer.name}</h3>
        <p className="mt-1 text-sm font-semibold text-tenger-700">{trainer.title || trainer.specialty}</p>
        {trainer.experience_years ? <p className="mt-1 text-sm text-ink-500">{trainer.experience_years} жилийн туршлагатай</p> : null}
      </Link>
    </motion.div>
  )
}
