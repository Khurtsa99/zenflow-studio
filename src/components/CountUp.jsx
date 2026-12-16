import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'framer-motion'

// Харагдах үед 0-ээс тоо руу гүйнэ
export default function CountUp({ to, duration = 1.6 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, Number(to) || 0, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, to, duration])
  return <span ref={ref}>{n}</span>
}
