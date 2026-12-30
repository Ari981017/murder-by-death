import { type ReactNode, useEffect, useState } from 'react'
import { attivaNotifiche, type StatoNotifiche, statoNotifiche } from '../lib/notifiche'
import { Icona } from './ui'

const Passo = ({ n, children }: { n: number; children: ReactNode }) => (
  <li className="flex items-start gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-oro font-bold text-notte">{n}</span><span className="pt-0.5">{children}</span></li>
)
const Segno = ({ nome }: { nome: 'condividi' | 'aggiungi' }) => <Icona nome={nome} className="mx-1 inline size-5 align-text-bottom text-oro" />

export const GuidaIPhone = () => (
  <div className="riquadro p-5">
    <h2 className="titolo text-xl">Prima di entrare</h2>
    <p className="mt-1 text-nebbia">Su iPhone gli avvisi arrivano solo così:</p>
    <ol className="mt-4 grid gap-3.5">
      <Passo n={1}>Apri questa pagina con <b>Safari</b>.</Passo>
      <Passo n={2}>Tocca <Segno nome="condividi" /><b>Condividi</b>.</Passo>
      <Passo n={3}>Scegli <Segno nome="aggiungi" /><b>Aggiungi alla schermata Home</b>.</Passo>
      <Passo n={4}>Apri <b>Mezzanotte</b> dalla schermata Home ed entra da lì.</Passo>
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
        {stato === 'bloccate' && 'Gli avvisi sono bloccati. Consentili nelle impostazioni del telefono, poi riapri questa pagina.'}
        {stato === 'non-disponibili' && 'Questo browser non può mandare avvisi. Tieni aperta la pagina: gli indizi compaiono da soli.'}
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
