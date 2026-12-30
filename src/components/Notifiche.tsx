import { type ReactNode, useEffect, useState } from 'react'
import { attivaNotifiche, isIOS, type StatoNotifiche, statoNotifiche } from '../lib/notifiche'
import { Icona } from './ui'

const Passo = ({ n, children }: { n: number; children: ReactNode }) => (
  <li className="flex items-start gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-oro font-bold text-notte">{n}</span><span className="pt-0.5">{children}</span></li>
)
const Segno = ({ nome }: { nome: 'puntini' | 'condividi' | 'aggiungi' }) => <Icona nome={nome} className="mx-1 inline size-5 align-text-bottom text-oro" />

export const GuidaIPhone = () => (
  <div className="riquadro p-5">
    <h2 className="titolo text-xl">Prima di entrare</h2>
    <p className="mt-1 text-nebbia">Su iPhone gli avvisi arrivano solo se metti l'app nella schermata Home:</p>
    <ol className="mt-4 grid gap-3.5">
      <Passo n={1}>Apri questa pagina con <b>Safari</b>, non dentro WhatsApp o Instagram.</Passo>
      <Passo n={2}>Tocca <Segno nome="condividi" /><b>Condividi</b>. Se non lo vedi, tocca prima i tre puntini <Segno nome="puntini" />accanto all'indirizzo.</Passo>
      <Passo n={3}>Scorri in basso e scegli <Segno nome="aggiungi" /><b>Aggiungi a Home</b> (o «alla schermata Home»). Se non c'è, tocca <b>Altro</b>.</Passo>
      <Passo n={4}>Se vedi <b>Apri come app web</b>, lascialo acceso. Tocca <b>Aggiungi</b>.</Passo>
      <Passo n={5}>Chiudi Safari e apri <b>Mezzanotte</b> dalla schermata Home.</Passo>
      <Passo n={6}>Entra, tocca <b>Attiva</b> e poi <b>Consenti</b>.</Passo>
    </ol>
  </div>
)

export function RiquadroNotifiche() {
  const [stato, setStato] = useState<StatoNotifiche | null>(null)
  const [errore, setErrore] = useState(false)
  const [attesa, setAttesa] = useState(false)
  useEffect(() => { statoNotifiche().then(setStato, () => setStato('da-attivare')) }, [])

  if (!stato || stato === 'attive') return null
  if (stato === 'da-installare') return <div className="mb-5"><GuidaIPhone /></div>
  return (
    <div className="riquadro mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
      <Icona nome="campana" className="size-8 text-oro" />
      <p className="min-w-44 flex-1">
        {stato === 'da-attivare' && 'Attiva gli avvisi per sapere subito quando arriva un indizio.'}
        {stato === 'bloccate' && (isIOS() ? 'Gli avvisi sono bloccati. Apri Impostazioni, Notifiche, Mezzanotte e consentili, poi riapri l\'app.' : 'Gli avvisi sono bloccati. Consentili nelle impostazioni del telefono, poi riapri questa pagina.')}
        {stato === 'non-disponibili' && `${isIOS() ? 'Per gli avvisi serve iOS 16.4 o più recente.' : 'Questo browser non può mandare avvisi.'} Tieni aperta la pagina: gli indizi compaiono da soli.`}
        {errore && <span className="mt-1 block text-oro-chiaro" role="alert">Attivazione non riuscita. Riprova.</span>}
      </p>
      {stato === 'da-attivare' && (
        <button className="bottone oro" disabled={attesa} onClick={async () => {
          setAttesa(true)
          setErrore(false)
          try { setStato(await attivaNotifiche()) } catch { setErrore(true) }
          setAttesa(false)
        }}>{attesa ? 'Attivo…' : 'Attiva'}</button>
      )}
    </div>
  )
}
