// Төгсгөлгүй гүйдэг эгнээ (hover хийхэд зогсоно)
export default function Marquee({ children, duration = 45, reverse = false, className = '' }) {
  return (
    <div className={`marquee overflow-hidden ${className}`}>
      <div className={`marquee-track ${reverse ? 'reverse' : ''}`} style={{ '--dur': `${duration}s` }}>
        <div className="flex shrink-0 gap-5 pr-5">{children}</div>
        <div className="flex shrink-0 gap-5 pr-5" aria-hidden="true">{children}</div>
      </div>
    </div>
  )
}
