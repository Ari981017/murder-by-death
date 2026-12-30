import { createClient } from '@supabase/supabase-js'
import { sendNotification, setVapidDetails } from 'web-push'

// Manda la notifica ai telefoni. Usa i permessi di chi chiama: solo la narratrice può.
export default async (req: Request) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 })
  const { VITE_SUPABASE_URL: url, VITE_VAPID_PUBLIC_KEY: pub, VAPID_PRIVATE_KEY: priv } = process.env
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_KEY
  if (!url || !key || !pub || !priv) return Response.json({ errore: 'Configurazione mancante' }, { status: 500 })

  const autorizzazione = req.headers.get('authorization')
  if (!autorizzazione) return new Response(null, { status: 401 })
  const supabase = createClient(url, key, { global: { headers: { Authorization: autorizzazione } }, auth: { persistSession: false } })
  const { data: narratrice } = await supabase.rpc('is_narrator')
  if (narratrice !== true) return new Response(null, { status: 403 })

  const corpo = await req.json().catch(() => null)
  if (!Array.isArray(corpo?.personaggi) || corpo.personaggi.some((p: unknown) => typeof p !== 'string')) return new Response(null, { status: 400 })

  const { data: telefoni, error } = await supabase.from('push_subscriptions').select('endpoint, p256dh, auth').in('character_id', corpo.personaggi)
  if (error) return Response.json({ errore: 'Lettura non riuscita' }, { status: 502 })

  setVapidDetails(process.env.URL?.startsWith('https') ? process.env.URL : 'https://villa-aurora.example', pub, priv)
  const testo = corpo.prova ? 'Prova riuscita: le notifiche funzionano' : 'È arrivato un nuovo indizio'
  const esiti = await Promise.all(telefoni.map(async (t) => {
    try {
      await sendNotification({ endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } }, JSON.stringify({ testo }), { TTL: 3600, urgency: 'high', timeout: 8000 })
      return true
    } catch (e) {
      // Il telefono ha tolto le notifiche: non serve più.
      if ([404, 410].includes((e as { statusCode?: number }).statusCode ?? 0)) await supabase.from('push_subscriptions').delete().eq('endpoint', t.endpoint)
      return false
    }
  }))
  return Response.json({ inviati: esiti.filter(Boolean).length, falliti: esiti.filter((x) => !x).length })
}
