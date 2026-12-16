import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { isEmail, isPhone } from '../lib/format'
import AuthShell from '../components/AuthShell'
import PasswordInput from '../components/PasswordInput'

export default function Register() {
  const { signUp, session } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('member')
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm: '', specialty: '', experience_years: '', phone: '', bio: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to="/" replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (form.full_name.trim().length < 2) errs.full_name = 'Нэрээ оруулна уу'
    if (!isEmail(form.email)) errs.email = 'Имэйл хаяг буруу байна'
    if (form.password.length < 6) errs.password = 'Нууц үг хамгийн багадаа 6 тэмдэгт байна'
    if (form.confirm !== form.password) errs.confirm = 'Нууц үг таарахгүй байна'
    if (role === 'trainer') {
      if (form.specialty.trim().length < 2) errs.specialty = 'Мэргэжлийн чиглэлээ бичнэ үү'
      if (form.experience_years !== '' && (isNaN(+form.experience_years) || +form.experience_years < 0 || +form.experience_years > 60)) errs.experience_years = '0-60 хооронд'
      if (form.phone.trim() && !isPhone(form.phone.trim())) errs.phone = 'Утасны дугаар буруу байна'
    }
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    const extra = role === 'trainer' ? { want_trainer: 'true', specialty: form.specialty.trim(), experience_years: String(+form.experience_years || 0), phone: form.phone.trim(), bio: form.bio.trim() } : {}
    const { data, error } = await signUp(form.email.trim(), form.password, form.full_name.trim(), extra)
    setBusy(false)
    if (error) return toast.error(error.message.includes('already') ? 'Энэ имэйл бүртгэлтэй байна' : error.message)
    if (data.session) {
      toast.success(role === 'trainer' ? 'Багшийн хүсэлт илгээгдлээ. Админ баталсны дараа багшийн эрх нээгдэнэ' : 'Амжилттай бүртгэгдлээ', { duration: 6000 })
      navigate('/')
    } else {
      toast.success('Имэйлээ шалгаад бүртгэлээ баталгаажуулна уу', { duration: 6000 })
      navigate('/login')
    }
  }

  const field = (k, label, type = 'text', auto) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      {type === 'password'
        ? <PasswordInput id={k} autoComplete={auto} className={`input py-3 ${errors[k] ? 'input-error' : ''}`} value={form[k]} onChange={set(k)} />
        : <input id={k} type={type} autoComplete={auto} className={`input py-3 ${errors[k] ? 'input-error' : ''}`} value={form[k]} onChange={set(k)} />}
      {errors[k] && <p className="mt-1 text-xs text-red-600">{errors[k]}</p>}
    </div>
  )

  return (
    <AuthShell
      title="Бүртгүүлэх"
      subtitle="Шинэ данс үүсгээд ангид бүртгүүлээрэй."
      footer={<>Бүртгэлтэй юу? <Link to="/login" className="font-semibold text-tenger-700 hover:underline">Нэвтрэх</Link></>}
    >
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-ink-200 bg-ink-50 p-1" role="tablist">
        {[['member', 'Гишүүн'], ['trainer', 'Дасгалжуулагч']].map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={role === k} onClick={() => setRole(k)} className={`rounded-full py-2 text-sm font-bold transition ${role === k ? 'bg-ink-900 text-white shadow-soft' : 'text-ink-600 hover:text-ink-900'}`}>{l}</button>
        ))}
      </div>
      {role === 'trainer' && <p className="mb-4 rounded-2xl bg-tenger-50 px-4 py-3 text-sm text-tenger-800">Багшаар бүртгүүлэх хүсэлтийг админ хянаж батална. Батлагдтал та энгийн гишүүний эрхтэй байна.</p>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        {field('full_name', 'Овог нэр', 'text', 'name')}
        {field('email', 'Имэйл', 'email', 'email')}
        {field('password', 'Нууц үг', 'password', 'new-password')}
        {field('confirm', 'Нууц үг давтах', 'password', 'new-password')}
        {role === 'trainer' && (
          <>
            {field('specialty', 'Мэргэжлийн чиглэл (жишээ: Йога, CrossFit)')}
            <div className="grid grid-cols-2 gap-3">
              {field('experience_years', 'Туршлага (жил)', 'number')}
              {field('phone', 'Утас', 'tel', 'tel')}
            </div>
            <div>
              <label className="label" htmlFor="bio">Өөрийн тухай</label>
              <textarea id="bio" rows={3} className="input py-3" value={form.bio} onChange={set('bio')} />
            </div>
          </>
        )}
        <button className="btn-primary w-full py-3 text-base" disabled={busy}>{busy ? 'Бүртгэж байна...' : role === 'trainer' ? 'Багшаар хүсэлт илгээх' : 'Бүртгүүлэх'}</button>
      </form>
    </AuthShell>
  )
}
