import { useEffect, useRef, useState } from 'react'
import ScrollProgress from './ScrollProgress'
import { Link, NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import Icon from './Icon'

function Logo({ light = false }) {
  return (
    <span className={`flex items-center gap-2.5 text-lg ${light ? 'text-white' : 'text-ink-900'}`}>
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${light ? 'bg-white/15' : 'bg-tenger-600'}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
          <path d="M4 17c3-9 6-9 8-4s5 5 8-4" />
        </svg>
      </span>
      <span className="font-display font-semibold"><span className={light ? 'text-white' : 'text-tenger-600'}>Zen</span>Flow</span>
    </span>
  )
}

// Хуудас солигдох үед гарч буй хуудас өөрийн агуулгыг хадгална (шинэ хуудас гэнэт харагдахаас сэргийлнэ)
function Frozen({ children }) {
  const ref = useRef(children)
  return ref.current
}

export default function Layout() {
  const { session, profile, isAdmin, isTrainer, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()
  const outlet = useOutlet()
  const { pathname } = useLocation()
  // /admin доторх шилжилтэд бүхэл хуудас дахин анимаци хийхгүй
  const pageKey = pathname.startsWith('/admin') ? '/admin' : pathname

  useEffect(() => { window.scrollTo(0, 0); setMenu(false) }, [pageKey])
  // гадна дарахад хувийн цэс хаагдана
  useEffect(() => {
    if (!menu) return
    const f = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false) }
    const k = (e) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('mousedown', f)
    document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', k) }
  }, [menu])
  const initial = (profile?.full_name || session?.user?.email || '?').trim().charAt(0).toUpperCase()

  const NavItem = ({ to, children, pill }) => (
    <NavLink to={to} onClick={() => setOpen(false)} className={({ isActive }) => `relative rounded-full px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'text-tenger-700' : 'text-ink-600 hover:text-ink-900'}`}>
      {({ isActive }) => (
        <>
          {isActive && <motion.span layoutId={pill} className="absolute inset-0 rounded-full bg-tenger-50" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
          <span className="relative">{children}</span>
        </>
      )}
    </NavLink>
  )

  async function handleSignOut() {
    await signOut()
    setOpen(false)
    toast.success('Системээс гарлаа')
    navigate('/')
  }

  const close = () => setOpen(false)
  const mainItems = (pill) => (
    <>
      <NavItem to="/classes" pill={pill}>Ангиуд</NavItem>
      <NavItem to="/trainers" pill={pill}>Багш нар</NavItem>
      <NavItem to="/events" pill={pill}>Арга хэмжээ</NavItem>
      <NavItem to="/about" pill={pill}>Бидний тухай</NavItem>
      <NavItem to="/plans" pill={pill}>Гишүүнчлэл</NavItem>
    </>
  )
  // Хувийн цэс (нэвтэрсэн үед): компьютер дээр аватарын доор, утсан дээр үндсэн цэсэнд
  const personal = [
    session && ['/my-bookings', 'Миний захиалга'],
    session && ['/progress', 'Прогресс'],
    session && ['/account', 'Данс'],
    isTrainer && ['/trainer', 'Багшийн самбар'],
    isAdmin && ['/admin', 'Админ'],
  ].filter(Boolean)
  const items = (pill) => (
    <>
      {mainItems(pill)}
      {personal.map(([to, l]) => <NavItem key={to} to={to} pill={pill}>{l}</NavItem>)}
    </>
  )

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <header className="sticky top-0 z-40 border-b border-ink-100 bg-mist/90 backdrop-blur-md">
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between py-3">
            <Link to="/" onClick={close} aria-label="ZenFlow нүүр хуудас"><Logo /></Link>

            <nav className="hidden items-center gap-0.5 whitespace-nowrap lg:flex">{mainItems('nav-pill')}</nav>

            <div className="hidden items-center gap-2 lg:flex">
              {session ? (
                <div className="relative" ref={menuRef}>
                  <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-haspopup="menu" className="flex items-center gap-2 rounded-full border border-ink-200 bg-white py-1 pl-1 pr-3 text-sm font-semibold text-ink-800 transition hover:border-ink-300">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tenger-600 text-sm font-bold text-white">{initial}</span>
                    <span className="max-w-[8rem] truncate">{profile?.full_name || 'Миний хэсэг'}</span>
                    <Icon name="chevron" size={16} className={`transition ${menu ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {menu && (
                      <motion.div role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.16 }}
                        className="absolute right-0 top-full mt-2 w-60 origin-top-right rounded-2xl border border-ink-100 bg-white p-2 shadow-lift">
                        <p className="truncate px-3 pb-2 pt-1 text-xs text-ink-500">{session.user.email}</p>
                        {personal.map(([to, l]) => (
                          <NavLink key={to} to={to} role="menuitem" onClick={() => setMenu(false)} className={({ isActive }) => `block rounded-xl px-3 py-2 text-sm font-semibold ${isActive ? 'bg-tenger-50 text-tenger-700' : 'text-ink-700 hover:bg-ink-50'}`}>{l}</NavLink>
                        ))}
                        <button type="button" role="menuitem" onClick={() => { setMenu(false); handleSignOut() }} className="mt-1 w-full rounded-xl border-t border-ink-100 px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">Гарах</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link to="/login" className="btn py-2 text-ink-700 hover:bg-ink-50">Нэвтрэх</Link>
                  <Link to="/register" className="btn-primary py-2">Бүртгүүлэх</Link>
                </>
              )}
            </div>

            <button className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink-50 lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Цэс хаах' : 'Цэс нээх'} aria-expanded={open}>
              <Icon name={open ? 'x' : 'menu'} size={22} />
            </button>
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute left-4 right-4 top-full mt-2 flex origin-top flex-col gap-1 rounded-2xl border border-ink-100 bg-white p-3 shadow-xl lg:hidden"
              >
                {items('nav-pill-m')}
                {session ? (
                  <button className="btn-outline mt-2" onClick={handleSignOut}>Гарах</button>
                ) : (
                  <div className="mt-2 flex gap-2">
                    <Link to="/login" className="btn-outline flex-1" onClick={close}>Нэвтрэх</Link>
                    <Link to="/register" className="btn-primary flex-1" onClick={close}>Бүртгүүлэх</Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main className="flex-1 overflow-x-clip">
        <motion.div key={pageKey} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          {outlet}
        </motion.div>
      </main>

      <footer className="mt-24 border-t border-ink-100 bg-ink-50 px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-600">Йога, Pilates, HIIT, CrossFit ангийн бүртгэл, гишүүнчлэл, ирцийг нэг дор.</p>
          </div>
          <nav className="flex flex-col gap-2 text-sm font-semibold text-ink-700" aria-label="Хуудсууд">
            <Link to="/classes" className="hover:text-tenger-700">Ангийн хуваарь</Link>
            <Link to="/trainers" className="hover:text-tenger-700">Дасгалжуулагчид</Link>
            <Link to="/events" className="hover:text-tenger-700">Арга хэмжээ</Link>
            <Link to="/about" className="hover:text-tenger-700">Бидний тухай</Link>
            <Link to="/plans" className="hover:text-tenger-700">Гишүүнчлэлийн багц</Link>
            {session ? <Link to="/my-bookings" className="hover:text-tenger-700">Миний захиалга</Link> : <Link to="/login" className="hover:text-tenger-700">Нэвтрэх</Link>}
          </nav>
          <p className="text-sm text-ink-500">© {new Date().getFullYear()} ZenFlow Studio</p>
        </div>
      </footer>
    </div>
  )
}
