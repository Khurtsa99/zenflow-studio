import { motion } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1]

// Хуудас бүрийн дээд хэсэг: бараан дэвсгэр, баруун талд зураг, доор тоон үзүүлэлтүүд
export default function PageHero({ eyebrow, title, text, image, stats = [], children }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-6">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink-900 text-white">
        {image && (
          <motion.img
            src={image}
            alt=""
            aria-hidden="true"
            draggable={false}
            initial={{ scale: 1.12, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease }}
            className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover md:w-[62%]"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-900 via-ink-900/90 to-ink-900/30 md:via-ink-900/80 md:to-transparent" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-900/80 via-transparent to-transparent" />

        <div className="px-6 pb-8 pt-12 sm:px-10 sm:pb-10 sm:pt-16 lg:px-14">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="max-w-xl">
            {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.22em] text-tenger-200">{eyebrow}</p>}
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.05] sm:text-6xl">{title}</h1>
            {text && <p className="mt-4 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">{text}</p>}
            {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
          </motion.div>

          {stats.length > 0 && (
            <motion.dl
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease }}
              className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/15 pt-6"
            >
              {stats.map((s) => (
                <div key={s.l} className="flex flex-col-reverse">
                  <dt className="text-xs font-semibold text-white/60">{s.l}</dt>
                  <dd className="font-display text-3xl font-semibold">{s.v}</dd>
                </div>
              ))}
            </motion.dl>
          )}
        </div>
      </div>
    </section>
  )
}

// Наалддаг шүүлтүүрийн мөр (header-ийн доор)
export function StickyBar({ children }) {
  return (
    <div className="relative z-30 -mx-4 md:sticky md:top-[61px] mt-6 border-b border-ink-100 bg-mist/85 px-4 py-3 backdrop-blur-md">
      {children}
    </div>
  )
}
