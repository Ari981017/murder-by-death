import { leggi, supabase } from './supabase'

const chiave = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const isInstallata = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
export const daInstallare = () => isIOS() && !isInstallata()

export type StatoNotifiche = 'attive' | 'da-attivare' | 'bloccate' | 'da-installare' | 'non-disponibili'

export const registraSW = () => ('serviceWorker' in navigator ? navigator.serviceWorker.register('/sw.js') : Promise.resolve(null))

export async function statoNotifiche(): Promise<StatoNotifiche> {
  if (daInstallare()) return 'da-installare'
  if (!chiave || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'non-disponibili'
  if (Notification.permission === 'denied') return 'bloccate'
  if (Notification.permission !== 'granted') return 'da-attivare'
  const sub = await (await registraSW())?.pushManager.getSubscription()
  if (!sub) return 'da-attivare'
  await salva(sub) // il telefono potrebbe aver cambiato personaggio
  return 'attive'
}

async function salva(sub: PushSubscription) {
  const { endpoint, keys } = sub.toJSON()
  await leggi(supabase.rpc('save_push', { p_endpoint: endpoint, p_p256dh: keys?.p256dh, p_auth: keys?.auth }))
}

export async function attivaNotifiche(): Promise<StatoNotifiche> {
  const permesso = await Notification.requestPermission()
  if (permesso !== 'granted') return permesso === 'denied' ? 'bloccate' : 'da-attivare'
  await registraSW()
  const reg = await navigator.serviceWorker.ready
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chiave }))
  await salva(sub)
  return 'attive'
}

export async function scollegaTelefono() {
  try {
    const sub = await (await registraSW())?.pushManager.getSubscription()
    if (!sub) return
    await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
    await sub.unsubscribe()
  } catch { /* si esce comunque */ }
}

export type EsitoAvviso = { inviati: number; falliti: number }
/** Manda "È arrivato un nuovo indizio" ai telefoni di questi personaggi. */
export async function avvisa(personaggi: string[], prova = false): Promise<EsitoAvviso> {
  const { data } = await supabase.auth.getSession()
  const r = await fetch('/.netlify/functions/avvisa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token}` },
    body: JSON.stringify({ personaggi, prova }),
  })
  if (!r.ok) throw new Error('Notifiche non inviate')
  return r.json()
}

let audio: AudioContext | null = null
/** I browser permettono il suono solo dopo un tocco. */
export const sbloccaSuono = () => {
  audio ??= new AudioContext()
  void audio.resume()
}
export function suona() {
  navigator.vibrate?.([120, 60, 120])
  if (audio?.state !== 'running') return
  // due rintocchi
  for (const [i, f] of [659, 494].entries()) {
    const t = audio.currentTime + i * 0.35, o = audio.createOscillator(), g = audio.createGain()
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)
    o.connect(g).connect(audio.destination)
    o.start(t)
    o.stop(t + 1.3)
  }
}
