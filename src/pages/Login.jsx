import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { isEmail } from '../lib/format'
import AuthShell from '../components/AuthShell'
import PasswordInput from '../components/PasswordInput'

export default function Login() {
  const { signIn, session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to={from} replace />

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (!isEmail(form.email)) errs.email = 'Имэйл хаяг буруу байна'
    if (!form.password) errs.password = 'Нууц үгээ оруулна уу'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    const { error } = await signIn(form.email.trim(), form.password)
    setBusy(false)
    if (error) return toast.error(error.message === 'Invalid login credentials' ? 'Имэйл эсвэл нууц үг буруу байна' : error.message)
    toast.success('Тавтай морил!')
    navigate(from, { replace: true })
  }

  return (
    <AuthShell
      title="Нэвтрэх"
      subtitle="ZenFlow дансаараа нэвтэрнэ үү."
      footer={<>Данс байхгүй юу? <Link to="/register" className="font-semibold text-tenger-700 hover:underline">Бүртгүүлэх</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="email">Имэйл</label>
          <input id="email" type="email" autoComplete="email" className={`input py-3 ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Нууц үг</label>
          <PasswordInput id="password" autoComplete="current-password" className={`input py-3 ${errors.password ? 'input-error' : ''}`} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
        </div>
        <div className="text-right text-sm"><Link to="/forgot-password" className="font-semibold text-tenger-700 hover:underline">Нууц үгээ мартсан уу?</Link></div>
        <button className="btn-primary w-full py-3 text-base" disabled={busy}>{busy ? 'Нэвтэрч байна...' : 'Нэвтрэх'}</button>
      </form>
    </AuthShell>
  )
}
