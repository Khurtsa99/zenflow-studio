import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'
import { formatDateTime } from '../../lib/format'
import Spinner from '../../components/Spinner'
import ErrorBox from '../../components/ErrorBox'

const TABS = [['pending', 'Хүлээгдэж буй'], ['approved', 'Батлагдсан'], ['rejected', 'Татгалзсан']]

export default function AdminTrainerRequests() {
  const [tab, setTab] = useState('pending')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    const { data, error: err } = await supabase.from('trainer_requests').select('*, profiles(full_name, email)').order('created_at', { ascending: false })
    if (err) setError(err.message); else setRows(data || [])
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  async function act(id, fn) {
    setBusy(id)
    const { error: err } = await supabase.rpc(fn, { p_id: id })
    setBusy(null)
    if (err) return toast.error(err.message)
    toast.success(fn === 'approve_trainer_request' ? 'Баталлаа. Багшийн профайл үүслээ' : 'Татгалзлаа')
    load()
  }

  const list = rows.filter((r) => r.status === tab)
  const count = (k) => rows.filter((r) => r.status === k).length

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold text-ink-900">Багшаар бүртгүүлэх хүсэлт</h2>
      <p className="mt-1 text-sm text-ink-600">Баталвал хэрэглэгч шууд "дасгалжуулагч" эрхтэй болж, багшийн самбараас өөрийн анги нээнэ.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`chip ${tab === k ? 'chip-active' : ''}`}>{l} ({count(k)})</button>)}
      </div>
      {loading ? <div className="py-16"><Spinner /></div> : error ? <div className="mt-6"><ErrorBox message={error} onRetry={load} /></div> : list.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-dashed border-ink-200 p-10 text-center text-sm text-ink-500">Энд хүсэлт алга.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {list.map((r) => (
            <li key={r.id} className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold text-ink-900">{r.profiles?.full_name || '—'}</p>
                  <p className="text-sm text-ink-500">{r.profiles?.email}{r.phone ? ` · ${r.phone}` : ''}</p>
                  <p className="mt-2 text-sm text-ink-700"><b>Чиглэл:</b> {r.specialty || '—'} · <b>Туршлага:</b> {r.experience_years} жил</p>
                  {r.bio && <p className="mt-1 max-w-xl text-sm text-ink-600">{r.bio}</p>}
                  <p className="mt-2 text-xs text-ink-400">{formatDateTime(r.created_at)}</p>
                </div>
                {r.status === 'pending' && (
                  <div className="flex gap-2">
                    <button type="button" className="btn-teal px-5 py-2 text-sm" disabled={busy === r.id} onClick={() => act(r.id, 'approve_trainer_request')}>Батлах</button>
                    <button type="button" className="btn-outline px-5 py-2 text-sm" disabled={busy === r.id} onClick={() => act(r.id, 'reject_trainer_request')}>Татгалзах</button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
