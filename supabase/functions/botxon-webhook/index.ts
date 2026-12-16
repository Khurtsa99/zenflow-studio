// Edge Function: botxon-webhook
// Botxon QPay төлбөр төлөгдөхөд POST хийнэ. Гарын үсгийг (HMAC-SHA256) шалгаад гишүүнчлэлийг идэвхжүүлнэ.
// JWT шалгалтгүй deploy хийнэ (Verify JWT = off). Secrets: BOTXON_WEBHOOK_SECRET (whsec_...), BOTXON_API_KEY.
// Webhook нэг л удаа ирдэг тул frontend-ийн botxon-pay { action: 'status' } шалгалт нөөц болж ажиллана.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const enc = new TextEncoder()

async function hmacHex(secret: string, body: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(body))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Тогтмол хугацаат харьцуулалт
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  const secret = (Deno.env.get('BOTXON_WEBHOOK_SECRET') || '').trim()
  if (!secret) return new Response('Webhook secret тохируулагдаагүй', { status: 500 })

  // JSON-ыг задлахаас өмнө түүхий body дээр гарын үсгийг шалгана
  const raw = await req.text()
  const got = req.headers.get('X-Botxon-Signature') || ''
  const want = `sha256=${await hmacHex(secret, raw)}`
  if (!safeEqual(got, want)) return new Response('Invalid signature', { status: 401 })

  let evt: any
  try { evt = JSON.parse(raw) } catch { return new Response('Bad JSON', { status: 400 }) }
  if (evt.event !== 'invoice.paid') return new Response('ok', { status: 200 })

  const paymentId = Number(String(evt.orderRef || '').replace('zenflow-', ''))
  if (!paymentId) return new Response('ok', { status: 200 })

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  try {
    const { data: p } = await admin
      .from('payments')
      .select('id, status, amount, provider_ref, membership_id, memberships(membership_plans(duration_days))')
      .eq('id', paymentId)
      .maybeSingle()
    // Манай үүсгэсэн нэхэмжлэх мөн эсэх, дүн таарч байгаа эсэхийг шалгана
    if (p && p.status !== 'paid' && p.provider_ref === evt.invoiceId && Math.round(Number(evt.amount)) === Math.round(Number(p.amount))) {
      const days = (p as any).memberships?.membership_plans?.duration_days ?? 30
      const start = new Date()
      const end = new Date(start.getTime() + days * 86400000)
      const fmt = (d: Date) => d.toISOString().slice(0, 10)
      await admin.from('payments').update({ status: 'paid', paid_at: evt.paidAt || new Date().toISOString() }).eq('id', p.id)
      await admin.from('memberships').update({ status: 'active', start_date: fmt(start), end_date: fmt(end) }).eq('id', p.membership_id)
    }
  } catch (e) {
    console.error(e)
    return new Response('Server error', { status: 500 })
  }
  return new Response(JSON.stringify({ received: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
})
