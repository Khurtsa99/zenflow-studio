import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '../lib/supabase'
import { formatMNT } from '../lib/format'
import Modal from './Modal'

// QPay зарим үед base64-ийг data: угтваргүй буцаадаг
const toDataUri = (v) => (String(v).startsWith('data:') ? v : `data:image/png;base64,${v}`)

const POLL_MS = 3000
const MAX_MS = 15 * 60 * 1000

// QPay нэхэмжлэх: QR, банкны апп-ын холбоос. 3 секунд тутам төлөвийг шалгаж, төлөгдмөгц амжилтын хуудас руу шилжинэ.
export default function QPayModal({ invoice, onClose }) {
  const navigate = useNavigate()
  const [status, setStatus] = useState('pending')
  const [checking, setChecking] = useState(false)
  const [expired, setExpired] = useState(false)
  const started = useRef(Date.now())
  const busy = useRef(false)

  const check = useCallback(async (manual = false) => {
    if (!invoice || busy.current) return
    busy.current = true
    if (manual) setChecking(true)
    const { data } = await supabase.functions.invoke('botxon-pay', { body: { action: 'status', payment_id: invoice.payment_id } })
    busy.current = false
    if (manual) setChecking(false)
    const s = data?.status
    if (s === 'paid') {
      setStatus('paid')
      navigate(`/payment/success?payment_id=${invoice.payment_id}`)
    } else if (manual) {
      setStatus(s === 'failed' ? 'failed' : 'pending')
    }
  }, [invoice, navigate])

  useEffect(() => {
    if (!invoice) return undefined
    started.current = Date.now()
    setExpired(false)
    setStatus('pending')
    const t = setInterval(() => {
      if (Date.now() - started.current > MAX_MS) { setExpired(true); clearInterval(t); return }
      if (!document.hidden) check(false)
    }, POLL_MS)
    return () => clearInterval(t)
  }, [invoice, check])

  return (
    <Modal open={!!invoice} title="QPay-ээр төлөх" onClose={onClose}>
      {invoice && (
        <div className="text-center">
          <p className="text-sm text-ink-500">{invoice.plan_name}</p>
          <p className="font-display text-3xl font-semibold text-ink-900">{formatMNT(invoice.amount)}</p>

          <div className="mx-auto mt-5 w-fit rounded-3xl border border-ink-100 bg-white p-4 shadow-soft">
            {invoice.qr_text
              ? <QRCodeSVG value={invoice.qr_text} size={224} aria-label="QPay QR код" />
              : invoice.qr_image
                ? <img src={toDataUri(invoice.qr_image)} alt="QPay QR код" className="h-56 w-56" />
                : <p className="w-56 py-20 text-sm text-ink-500">QR код ирсэнгүй</p>}
          </div>
          <p className="mt-4 text-sm text-ink-600">Банкны апп-аараа QR кодыг уншуулж төлнө үү.</p>

          {invoice.urls?.length > 0 && (
            <div className="mt-5 sm:hidden">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-500">Эсвэл банкаа сонгоно уу</p>
              <div className="grid grid-cols-4 gap-2">
                {invoice.urls.map((u) => (
                  <a key={u.name + u.link} href={u.link} className="flex flex-col items-center gap-1 rounded-2xl border border-ink-100 p-2 text-[11px] font-semibold text-ink-700">
                    {u.logo && <img src={u.logo} alt="" className="h-9 w-9 rounded-xl object-cover" />}
                    <span className="line-clamp-2 leading-tight">{u.name}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 rounded-2xl bg-ink-50 px-4 py-3 text-sm">
            {status === 'failed' ? (
              <span className="font-semibold text-red-600">Төлбөр амжилтгүй боллоо. Хаагаад дахин оролдоно уу.</span>
            ) : expired ? (
              <span className="text-ink-600">Автомат шалгалт зогслоо. Төлсөн бол доорх товчийг дарна уу.</span>
            ) : (
              <span className="inline-flex items-center gap-2 text-ink-600">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                Төлбөрийг хүлээж байна. Төлсний дараа автоматаар шилжинэ.
              </span>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <button type="button" className="btn-outline flex-1 py-3" onClick={onClose}>Хаах</button>
            <button type="button" className="btn-primary flex-1 py-3" disabled={checking} onClick={() => check(true)}>
              {checking ? 'Шалгаж байна...' : 'Төлсөн, шалгах'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
