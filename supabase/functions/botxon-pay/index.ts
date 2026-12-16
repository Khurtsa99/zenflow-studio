// Edge Function: botxon-pay
// Botxon (QPay) төлбөрийн гарц.
//   { action: 'create', plan_id }    -> memberships + payments (pending) үүсгээд QPay нэхэмжлэх (QR, банкны холбоос) буцаана
//   { action: 'status', payment_id } -> Botxon-оос төлөвийг шалгаж, төлөгдсөн бол гишүүнчлэлийг идэвхжүүлнэ
// Secrets: BOTXON_API_KEY (gw_live_...). service_role түлхүүр, API түлхүүр зөвхөн ЭНД (сервер талд).
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'

const BOTXON = 'https://botxon.chat/api/gateway/v1'
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const botxon = (path: string, init: RequestInit = {}) =>
  fetch(`${BOTXON}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${(Deno.env.get('BOTXON_API_KEY') || '').trim()}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  })

// Төлбөр төлөгдсөн бол payments -> paid, memberships -> active (давхар дуудагдсан ч нэг л удаа)
async function activate(admin: SupabaseClient, paymentId: number, paidAmount: number) {
  const { data: p } = await admin
    .from('payments')
    .select('id, status, amount, membership_id, memberships(membership_plans(duration_days))')
    .eq('id', paymentId)
    .maybeSingle()
  if (!p || p.status === 'paid') return
  // Төлсөн дүн захиалгын дүнтэй таарч байгаа эсэхийг шалгана
  if (Math.round(Number(paidAmount)) !== Math.round(Number(p.amount))) {
    console.error('Дүн таарахгүй', paymentId, paidAmount, p.amount)
    return
  }
  const days = (p as any).memberships?.membership_plans?.duration_days ?? 30
  const start = new Date()
  const end = new Date(start.getTime() + days * 86400000)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  await admin.from('payments').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', p.id)
  await admin.from('memberships').update({ status: 'active', start_date: fmt(start), end_date: fmt(end) }).eq('id', p.membership_id)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    if (!Deno.env.get('BOTXON_API_KEY')) return json({ error: 'Төлбөрийн гарц тохируулагдаагүй байна (BOTXON_API_KEY)' }, 500)

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Нэвтрээгүй байна' }, 401)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } })
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) return json({ error: 'Нэвтрээгүй байна' }, 401)

    const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const body = await req.json().catch(() => ({}))

    // ---------- Нэхэмжлэх үүсгэх ----------
    if (body.action === 'create') {
      if (!body.plan_id) return json({ error: 'plan_id шаардлагатай' }, 400)
      const { data: plan } = await admin.from('membership_plans').select('*').eq('id', body.plan_id).eq('is_active', true).maybeSingle()
      if (!plan) return json({ error: 'Багц олдсонгүй' }, 404)

      // Өмнө нь төлөгдөөгүй орхисон Botxon нэхэмжлэхүүдийг хаана (хуучин QR-аар төлсөн ч status шалгалтаар идэвхжинэ)
      const { data: old } = await admin.from('payments').select('id, membership_id').eq('user_id', user.id).eq('provider', 'botxon').eq('status', 'pending')
      for (const o of old || []) {
        await admin.from('payments').update({ status: 'failed' }).eq('id', o.id).eq('status', 'pending')
        await admin.from('memberships').update({ status: 'cancelled' }).eq('id', o.membership_id).eq('status', 'pending')
      }

      const { data: membership, error: mErr } = await admin
        .from('memberships').insert({ user_id: user.id, plan_id: plan.id, status: 'pending' }).select().single()
      if (mErr) throw mErr
      const { data: payment, error: pErr } = await admin
        .from('payments')
        .insert({ user_id: user.id, membership_id: membership.id, amount: plan.price, status: 'pending', provider: 'botxon' })
        .select().single()
      if (pErr) throw pErr

      const res = await botxon('/invoices', {
        method: 'POST',
        body: JSON.stringify({
          amount: Math.round(Number(plan.price)),
          description: `ZenFlow · ${plan.name}`,
          orderRef: `zenflow-${payment.id}`,
          customerName: (user.email || '').slice(0, 100),
        }),
      })
      const inv = await res.json().catch(() => ({}))
      if (!res.ok || !inv.id) {
        console.error('Botxon invoice алдаа', res.status, inv)
        await admin.from('payments').update({ status: 'failed' }).eq('id', payment.id)
        await admin.from('memberships').update({ status: 'cancelled' }).eq('id', membership.id)
        const msg = res.status === 401 ? 'Төлбөрийн гарцын түлхүүр буруу байна' : res.status === 429 ? 'Хэт олон хүсэлт. Түр хүлээгээд дахин оролдоно уу' : 'QPay нэхэмжлэх үүсгэж чадсангүй. Дахин оролдоно уу'
        return json({ error: msg }, 502)
      }
      await admin.from('payments').update({ provider_ref: inv.id }).eq('id', payment.id)

      return json({
        payment_id: payment.id,
        amount: inv.amount ?? plan.price,
        plan_name: plan.name,
        qr_image: inv.qrImage ?? null,
        qr_text: inv.qrText ?? null,
        short_url: inv.shortUrl ?? null,
        urls: Array.isArray(inv.urls) ? inv.urls : [],
      })
    }

    // ---------- Төлөв шалгах (polling) ----------
    if (body.action === 'status') {
      const id = Number(body.payment_id)
      if (!id) return json({ error: 'payment_id шаардлагатай' }, 400)
      const { data: p } = await admin.from('payments').select('id, user_id, status, provider, provider_ref').eq('id', id).maybeSingle()
      if (!p || p.user_id !== user.id) return json({ error: 'Төлбөр олдсонгүй' }, 404)
      if (p.status === 'paid') return json({ status: 'paid' })
      if (p.provider !== 'botxon' || !p.provider_ref) return json({ status: p.status })

      const res = await botxon(`/invoices/${encodeURIComponent(p.provider_ref)}`)
      const inv = await res.json().catch(() => ({}))
      if (!res.ok) return json({ status: p.status })
      if (inv.status === 'paid') {
        await activate(admin, p.id, inv.amount)
        const { data: again } = await admin.from('payments').select('status').eq('id', p.id).single()
        return json({ status: again?.status ?? 'pending' })
      }
      return json({ status: inv.status === 'failed' ? 'failed' : p.status === 'failed' ? 'failed' : 'pending' })
    }

    return json({ error: 'Буруу action' }, 400)
  } catch (e) {
    console.error(e)
    return json({ error: 'Серверийн алдаа гарлаа' }, 500)
  }
})
