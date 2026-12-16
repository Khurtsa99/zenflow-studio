import { motion, useScroll, useSpring } from 'framer-motion'

// Хуудасны дээд талын scroll явцын зураас
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 })
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-tenger-600 via-tenger-400 to-saffron" />
}
