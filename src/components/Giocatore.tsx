import { useCallback, useEffect, useRef, useState } from 'react'
import { useAggiornamento, usePresenza } from '../lib/dati'
import { suona } from '../lib/notifiche'
import { leggi, nomeProprio, ora, supabase } from '../lib/supabase'
import type { Consegna, Indizio, Personaggio, Scheda } from '../lib/tipi'
import { Note } from './Note'
import { RiquadroNotifiche } from './Notifiche'
import { Descrizione, Galleria, SchedaSegreta } from './Persone'
import { Attesa, Barra, Finestra, Icona, SenzaRete } from './ui'
import { Villa } from './Villa'
import { NOMI_STILE, VistaIndizio } from './VistaIndizio'

type Pagina = 'io' | 'indizi' | 'villa' | 'persone' | 'note'
type Ricevuto = Consegna & { clues: Indizio }

export function Giocatore({ io, utente, esci }: { io: string; utente: string; esci: () => Promise<void> }) {
  const [pagina, setPagina] = useState<Pagina>('io')
  const [persone, setPersone] = useState<Personaggio[]>([])
  const [scheda, setScheda] = useState<Scheda | null>(null)
  const [ricevuti, setRicevuti] = useState<Ricevuto[]>([])
  const [aperto, setAperto] = useState<Ricevuto | null>(null)
  const [persona, setPersona] = useState<Personaggio | null>(null)
  const [avviso, setAvviso] = useState<Ricevuto | null>(null)
  const [uscita, setUscita] = useState(false)
  const visti = useRef<Set<string> | null>(null)
  usePresenza(io)

  const carica = useCallback(async () => {
    const [r, p, s] = await Promise.all([
      leggi<Ricevuto[]>(supabase.from('deliveries').select('*, clues(*)').eq('character_id', io).order('sent_at', { ascending: false })),
      leggi<Personaggio[]>(supabase.from('characters').select().order('position')),
      leggi<Scheda>(supabase.from('character_secrets').select().eq('character_id', io).single()),
    ])
    const nuovo = visti.current && r.find((x) => !visti.current!.has(x.clue_id))
    visti.current = new Set(r.map((x) => x.clue_id))
    setRicevuti(r)
    setPersone(p)
    setScheda(s)
    if (nuovo) {
      setAvviso(nuovo)
      suona()
    }
  }, [io])
  const { aggiorna, errore, pronto } = useAggiornamento(carica)

  useEffect(() => {
    const dallaNotifica = (e: MessageEvent) => e.data === 'apri-indizi' && setPagina('indizi')
    navigator.serviceWorker?.addEventListener('message', dallaNotifica)
    return () => navigator.serviceWorker?.removeEventListener('message', dallaNotifica)
  }, [])

  const apri = (x: Ricevuto) => {
    setAvviso(null)
    setPersona(null)
    setAperto(x)
    setPagina('indizi')
    if (!x.read_at) void supabase.rpc('mark_read', { p_clue: x.clue_id }).then(() => aggiorna())
  }

  const me = persone.find((p) => p.id === io)
  if (!pronto || !me || !scheda) return <Attesa testo={errore ? 'Non riesco a collegarmi. Riprovo da solo…' : undefined} />
  const nuovi = ricevuti.filter((x) => !x.read_at).length

  return (
    <>
      {errore && <SenzaRete />}
      {avviso && (
        <div className="arriva fixed inset-x-3 top-[max(.75rem,env(safe-area-inset-top))] z-30 mx-auto max-w-lg" role="alert">
          <button onClick={() => apri(avviso)} className="flex w-full items-center gap-3 rounded-xl bg-carta p-4 text-left text-inchiostro shadow-2xl shadow-black">
            <Icona nome="busta" className="size-9 text-vino" />
            <span className="flex-1"><b className="block text-lg leading-tight">È arrivato un nuovo indizio</b>Tocca per aprirlo</span>
          </button>
        </div>
      )}
      <main className="mx-auto max-w-2xl px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-28">
        {pagina === 'io' && <>
          <RiquadroNotifiche />
          <p className="etichetta">Tu sei</p>
          <h1 className="titolo mb-4 text-4xl">{me.name}</h1>
          <Descrizione p={me} />
          <p className="my-5 border-l-3 border-oro pl-3 text-nebbia">Non mostrare questa pagina. Puoi tacere o mentire sui tuoi segreti e sui tuoi spostamenti, ma non inventare prove.</p>
          <SchedaSegreta s={scheda} />
          <button className="mt-6 w-full py-3 text-nebbia underline" onClick={() => setUscita(true)}>Esci</button>
        </>}

        {pagina === 'indizi' && <>
          <h1 className="titolo mb-4 text-3xl">I miei indizi</h1>
          <ul className="grid gap-3">
            {ricevuti.map((x) => (
              <li key={x.clue_id}><button onClick={() => apri(x)} className={`riquadro flex w-full items-center gap-3 p-4 text-left ${x.read_at ? '' : 'border-oro! bg-notte-3!'}`}>
                <span className="flex-1"><span className="etichetta">{NOMI_STILE[x.clues.style]}</span><b className="titolo block text-xl">{x.clues.title}</b></span>
                {x.read_at ? <span className="text-sm text-nebbia">{ora(x.sent_at)}</span> : <span className="rounded-full bg-vino px-2.5 py-0.5 text-sm font-bold">Nuovo</span>}
                <Icona nome="avanti" className="size-5 text-oro" />
              </button></li>
            ))}
          </ul>
        </>}
        {pagina === 'villa' && <Villa />}
        {pagina === 'persone' && <><h1 className="titolo mb-4 text-3xl">Gli ospiti</h1><Galleria persone={persone} scegli={setPersona} io={io} /></>}
        {pagina === 'note' && <Note utente={utente} />}
      </main>
      <Barra<Pagina> attiva={pagina} scegli={setPagina} voci={[
        { id: 'io', nome: 'Io', icona: 'persona' }, { id: 'indizi', nome: 'Indizi', icona: 'busta', numero: nuovi },
        { id: 'villa', nome: 'Villa', icona: 'casa' }, { id: 'persone', nome: 'Ospiti', icona: 'gruppo' }, { id: 'note', nome: 'Note', icona: 'matita' },
      ]} />
      {aperto && <Finestra titolo={aperto.clues.title} chiudi={() => setAperto(null)}><VistaIndizio indizio={aperto.clues} /></Finestra>}
      {persona && <Finestra titolo={persona.name} chiudi={() => setPersona(null)}><Descrizione p={persona} /></Finestra>}
      {uscita && <Finestra titolo="Vuoi uscire?" chiudi={() => setUscita(false)}><p className="mb-5 text-lg">Per rientrare ti servirà la password di {nomeProprio(me.name)}.</p><button className="bottone vino w-full" onClick={() => void esci()}>Esci</button></Finestra>}
    </>
  )
}
