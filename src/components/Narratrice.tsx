import { marked } from 'marked'
import { useCallback, useMemo, useState } from 'react'
import { useAggiornamento, usePresenza } from '../lib/dati'
import { avvisa } from '../lib/notifiche'
import { leggi, nomeProprio, ora, supabase } from '../lib/supabase'
import type { Consegna, Documento, Guida, Indizio, Personaggio, Scheda } from '../lib/tipi'
import { Descrizione, SchedaSegreta, Volto } from './Persone'
import { Attesa, Barra, Finestra, Icona, SenzaRete } from './ui'
import { Villa } from './Villa'
import { NOMI_STILE, VistaIndizio } from './VistaIndizio'

type Pagina = 'indizi' | 'persone' | 'villa' | 'storia' | 'altro'
type Dati = { persone: Personaggio[]; schede: Scheda[]; indizi: Indizio[]; guide: Map<string, Guida>; consegne: Consegna[]; storia: Documento[]; telefoni: Set<string> }
type Invio = { indizio: Indizio | null; a: string[] }

const GRUPPI = [
  { id: '1', nome: 'Atto 1', sotto: 'Indizi iniziali' }, { id: '2', nome: 'Atto 2', sotto: 'I sospetti si allargano' }, { id: '3', nome: 'Atto 3', sotto: 'Il passato' },
  { id: '4', nome: 'Atto 4', sotto: 'La stretta finale' }, { id: 'L', nome: 'Lettere', sotto: 'Le lettere di Alberto' },
]
const gruppo = (x: Indizio) => (x.id.startsWith('L') ? 'L' : String(x.act))

export function Narratrice({ esci }: { esci: () => Promise<void> }) {
  const [pagina, setPagina] = useState<Pagina>('indizi')
  const [atto, setAtto] = useState('2')
  const [d, setD] = useState<Dati | null>(null)
  const [aperto, setAperto] = useState<string | null>(null)
  const [scelta, setScelta] = useState<Invio | null>(null)
  const [conferma, setConferma] = useState<Invio | null>(null)
  const [persona, setPersona] = useState<Personaggio | null>(null)
  const [azzera, setAzzera] = useState(false)
  const [messaggio, setMessaggio] = useState('')
  const [occupata, setOccupata] = useState(false)
  const collegati = usePresenza('narratrice')

  const carica = useCallback(async () => {
    const [persone, schede, indizi, guide, consegne, storia, telefoni] = await Promise.all([
      leggi<Personaggio[]>(supabase.from('characters').select().order('position')),
      leggi<Scheda[]>(supabase.from('character_secrets').select()),
      leggi<Indizio[]>(supabase.from('clues').select().order('position')),
      leggi<Guida[]>(supabase.from('clue_guide').select()),
      leggi<Consegna[]>(supabase.from('deliveries').select().order('sent_at')),
      leggi<Documento[]>(supabase.from('narrator_docs').select().order('position')),
      leggi<{ character_id: string }[]>(supabase.from('push_subscriptions').select('character_id')),
    ])
    setD({ persone, schede, indizi, consegne, storia, guide: new Map(guide.map((g) => [g.clue_id, g])), telefoni: new Set(telefoni.map((t) => t.character_id)) })
  }, [])
  const { aggiorna, errore } = useAggiornamento(carica)

  const perIndizio = useMemo(() => {
    const m = new Map<string, Consegna[]>()
    d?.consegne.forEach((c) => m.set(c.clue_id, [...(m.get(c.clue_id) ?? []), c]))
    return m
  }, [d])

  const di = (t: string) => { setMessaggio(t); setTimeout(() => setMessaggio((m) => (m === t ? '' : m)), 5000) }
  const nome = (id: string) => nomeProprio(d!.persone.find((p) => p.id === id)!.name)
  /** Chi non ha ancora questo indizio. */
  const senza = (clue: string) => d!.persone.map((p) => p.id).filter((p) => !perIndizio.get(clue)?.some((c) => c.character_id === p))
  const elenco = (ids: string[]) => (ids.length === d!.persone.length ? 'tutti' : ids.map(nome).join(', '))

  const invia = async ({ indizio, a }: Invio) => {
    setOccupata(true)
    try {
      const arrivati = indizio ? await leggi<string[]>(supabase.rpc('send_clue', { p_clue: indizio.id, p_characters: a })) : await leggi<string[]>(supabase.rpc('send_letters'))
      di(indizio ? `Inviato a ${elenco(arrivati)}` : 'Lettere consegnate')
      // Se la notifica non parte, l'indizio è comunque arrivato nell'app.
      avvisa(arrivati).catch(() => di("Indizio arrivato, ma l'avviso sul telefono non è partito"))
    } catch (e) {
      di((e as Error).message.includes('già inviato') ? 'Questa persona ha già l\'indizio' : 'Invio non riuscito: controlla la connessione e riprova')
    }
    setConferma(null)
    setScelta(null)
    setAperto(null)
    await aggiorna()
    setOccupata(false)
  }

  if (!d) return <Attesa testo={errore ? 'Non riesco a collegarmi. Riprovo da solo…' : undefined} />
  const visibili = d.indizi.filter((x) => gruppo(x) === atto)
  const lettereDaDare = d.indizi.filter((x) => gruppo(x) === 'L' && !perIndizio.has(x.id)).length

  return (
    <>
      {errore && <SenzaRete />}
      {messaggio && <p role="status" className="arriva fixed inset-x-3 top-[max(.75rem,env(safe-area-inset-top))] z-30 mx-auto max-w-md rounded-xl bg-carta p-4 text-center text-lg font-bold text-inchiostro shadow-2xl shadow-black">{messaggio}</p>}
      <main className="mx-auto max-w-2xl px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-28">
        {pagina === 'indizi' && <>
          <div className="flex items-end justify-between gap-3"><h1 className="titolo text-3xl">Indizi</h1><p className="text-nebbia">{collegati.size - (collegati.has('narratrice') ? 1 : 0)} su 13 collegati</p></div>
          <div className="my-4 grid grid-cols-5 gap-1 rounded-xl bg-notte-2 p-1">
            {GRUPPI.map((g) => {
              const resto = d.indizi.filter((x) => gruppo(x) === g.id && !perIndizio.has(x.id)).length
              return <button key={g.id} aria-pressed={atto === g.id} onClick={() => { setAtto(g.id); setAperto(null) }} className={`min-h-13 rounded-lg text-[.95rem] leading-tight font-bold ${atto === g.id ? 'bg-oro text-notte' : 'text-nebbia'}`}>{g.nome}<span className="block text-xs font-normal">{resto ? `${resto} da dare` : 'dati'}</span></button>
            })}
          </div>
          <p className="mb-3 text-nebbia">{GRUPPI.find((g) => g.id === atto)!.sotto}{atto === '1' && ': ognuno ha già il suo dall\'inizio.'}</p>
          {atto === 'L' && lettereDaDare > 0 && <button className="bottone oro mb-4 w-full" onClick={() => setConferma({ indizio: null, a: [] })}><Icona nome="invia" className="size-5" />Consegna {lettereDaDare === 13 ? 'tutte le 13 lettere' : `le ${lettereDaDare} lettere rimaste`}</button>}
          <ul className="grid gap-3">
            {visibili.map((x) => {
              const g = d.guide.get(x.id)!, dati = perIndizio.get(x.id), mancano = senza(x.id)
              const su = aperto === x.id
              return (
                <li key={x.id} className={dati ? 'rounded-xl border border-white/10' : 'riquadro'}>
                  <button className={`flex w-full items-center gap-3 p-4 text-left ${dati && !su ? 'opacity-60' : ''}`} aria-expanded={su} onClick={() => setAperto(su ? null : x.id)}>
                    <Volto id={g.suggested_character} />
                    <span className="flex-1">
                      <span className="etichetta">{NOMI_STILE[x.style]}, per {nome(g.suggested_character)}</span>
                      <b className="titolo block text-xl">{x.title}</b>
                      {g.is_key && <span className="text-[.95rem] text-oro-chiaro">🔑 Serve per la soluzione</span>}
                      {g.is_decoy && <span className="text-[.95rem] text-nebbia">🎭 Sposta i sospetti da Marcello</span>}
                      {dati && <span className="flex items-start gap-1.5 text-sm"><Icona nome="spunta" className="mt-0.5 size-4" />{dati.length === d.persone.length ? `Dato a tutti, letto da ${dati.filter((c) => c.read_at).length}` : `Dato a ${dati.map((c) => `${nome(c.character_id)} alle ${ora(c.sent_at)}${c.read_at ? ' (letto)' : ''}`).join(', ')}`}</span>}
                    </span>
                    <Icona nome="avanti" className={`size-5 text-oro transition-transform ${su ? '-rotate-90' : 'rotate-90'}`} />
                  </button>
                  {su && (
                    <div className="sale px-4 pb-4">
                      <VistaIndizio indizio={x} />
                      {g.means && <dl className="mt-5 grid gap-2 leading-snug">
                        <div><dt className="etichetta">Fa pensare</dt><dd>{g.seems}</dd></div>
                        <div><dt className="etichetta">In realtà</dt><dd>{g.means}</dd></div>
                        <div><dt className="etichetta">Mette in gioco</dt><dd>{g.involves}</dd></div>
                      </dl>}
                      {!dati && g.warning && <p className="mt-4 rounded-lg border border-oro/50 bg-oro/10 px-3 py-2">{g.warning}</p>}
                      {!dati && <div className="mt-5 grid grid-cols-2 gap-2">
                        <button className="bottone oro col-span-2 text-lg" onClick={() => setConferma({ indizio: x, a: [g.suggested_character] })}><Icona nome="invia" className="size-5" />Invia a {nome(g.suggested_character)}</button>
                        <button className="bottone bordo" onClick={() => setScelta({ indizio: x, a: [g.suggested_character] })}>A più persone</button>
                        <button className="bottone bordo" onClick={() => setConferma({ indizio: x, a: d.persone.map((p) => p.id) })}>A tutti</button>
                      </div>}
                      {dati && mancano.length > 0 && <div className="mt-5 grid grid-cols-2 gap-2">
                        <button className="bottone oro" onClick={() => setScelta({ indizio: x, a: [] })}>Invia ad altri</button>
                        <button className="bottone bordo" onClick={() => setConferma({ indizio: x, a: mancano })}>A tutti gli altri</button>
                      </div>}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </>}

        {pagina === 'persone' && <>
          <h1 className="titolo mb-4 text-3xl">Personaggi</h1>
          <ul className="grid gap-3">
            {d.persone.map((p) => (
              <li key={p.id}><button className="riquadro flex w-full items-center gap-3 p-3 text-left" onClick={() => setPersona(p)}>
                <Volto id={p.id} className="size-16" />
                <span className="flex-1"><b className="titolo block text-xl">{p.name}</b>
                  <span className="flex items-center gap-1.5 text-[.95rem]"><span className={`size-2.5 rounded-full ${collegati.has(p.id) ? 'bg-emerald-400' : 'bg-slate-500'}`} />{collegati.has(p.id) ? 'Con l\'app aperta' : 'App chiusa'}</span>
                  <span className="text-[.95rem] text-nebbia">{d.telefoni.has(p.id) ? 'Notifiche attive' : 'Notifiche non attive'}</span></span>
                <Icona nome="avanti" className="size-5 text-oro" />
              </button></li>
            ))}
          </ul>
        </>}

        {pagina === 'villa' && <Villa />}

        {pagina === 'storia' && <>
          <h1 className="titolo mb-4 text-3xl">La storia</h1>
          <div className="grid gap-3">
            {d.storia.map((s) => <details key={s.id} className="riquadro group"><summary className="titolo flex min-h-14 cursor-pointer list-none items-center justify-between px-4 py-2 text-xl">{s.title}<Icona nome="avanti" className="size-5 rotate-90 text-oro group-open:-rotate-90" /></summary>
              <div className="prosa px-4 pb-5" dangerouslySetInnerHTML={{ __html: marked.parse(s.body, { async: false }) }} /></details>)}
          </div>
        </>}

        {pagina === 'altro' && <>
          <h1 className="titolo mb-4 text-3xl">Impostazioni</h1>
          <section className="riquadro mb-4 p-4">
            <h2 className="titolo text-xl">Notifiche</h2>
            <p className="my-2">{d.telefoni.size === 13 ? 'Tutti e 13 le hanno attivate.' : <>Attive per {d.telefoni.size} su 13. Mancano: {d.persone.filter((p) => !d.telefoni.has(p.id)).map((p) => nomeProprio(p.name)).join(', ')}.</>}</p>
            <button className="bottone oro w-full" disabled={occupata || !d.telefoni.size} onClick={async () => {
              setOccupata(true)
              try { const e = await avvisa(d.persone.map((p) => p.id), true); di(`Prova inviata a ${e.inviati} telefoni${e.falliti ? `, ${e.falliti} non raggiunti` : ''}`) } catch { di('La prova non è partita') }
              await aggiorna()
              setOccupata(false)
            }}>Manda una prova a tutti</button>
          </section>
          <section className="riquadro mb-4 p-4">
            <h2 className="titolo text-xl">Ricomincia da capo</h2>
            <p className="my-2">Dopo le prove riporta tutto all'inizio: ognuno torna ad avere solo il primo indizio e le note vengono cancellate.</p>
            <button className="bottone bordo w-full" onClick={() => setAzzera(true)}>Ricomincia da capo</button>
          </section>
          <button className="w-full py-3 text-nebbia underline" onClick={() => void esci()}>Esci</button>
        </>}
      </main>

      <Barra<Pagina> attiva={pagina} scegli={setPagina} voci={[
        { id: 'indizi', nome: 'Indizi', icona: 'busta' }, { id: 'persone', nome: 'Personaggi', icona: 'gruppo' }, { id: 'villa', nome: 'Villa', icona: 'casa' },
        { id: 'storia', nome: 'Storia', icona: 'libro' }, { id: 'altro', nome: 'Altro', icona: 'altro' },
      ]} />

      {scelta && !conferma && (
        <Finestra titolo="A chi lo mandi?" chiudi={() => setScelta(null)}>
          <ul className="grid gap-1.5">
            {d.persone.filter((p) => senza(scelta.indizio!.id).includes(p.id)).map((p) => (
              <li key={p.id}><label className="flex min-h-14 items-center gap-3 rounded-lg bg-notte/50 px-3 text-lg">
                <input type="checkbox" className="size-6 accent-oro" checked={scelta.a.includes(p.id)} onChange={(e) => setScelta({ ...scelta, a: d.persone.map((q) => q.id).filter((q) => (q === p.id ? e.target.checked : scelta.a.includes(q))) })} />
                <Volto id={p.id} className="size-10" />{nomeProprio(p.name)}
              </label></li>
            ))}
          </ul>
          <button className="bottone oro sticky bottom-0 mt-4 w-full text-lg" disabled={!scelta.a.length} onClick={() => setConferma(scelta)}>{!scelta.a.length ? 'Scegli almeno una persona' : scelta.a.length === 1 ? 'Continua con 1 persona' : `Continua con ${scelta.a.length} persone`}</button>
        </Finestra>
      )}
      {conferma && (
        <Finestra titolo={conferma.indizio ? 'Confermi l\'invio?' : 'Consegni le lettere?'} chiudi={() => setConferma(null)}>
          <p className="mb-5 text-lg">{conferma.indizio ? <><b>{conferma.indizio.title}</b> andrà a <b>{elenco(conferma.a)}</b>.</> : 'Ogni personaggio riceverà la sua lettera.'} Non si può annullare.</p>
          <div className="grid grid-cols-2 gap-3"><button className="bottone bordo" onClick={() => setConferma(null)}>Annulla</button><button className="bottone oro" disabled={occupata} onClick={() => void invia(conferma)}>{occupata ? 'Invio…' : 'Invia'}</button></div>
        </Finestra>
      )}
      {persona && <Finestra titolo={persona.name} chiudi={() => setPersona(null)}>
        <Descrizione p={persona} />
        <h3 className="titolo mt-6 mb-3 text-xl">Indizi che ha ricevuto</h3>
        <div className="grid gap-2">{d.consegne.filter((c) => c.character_id === persona.id).map((c) => { const x = d.indizi.find((i) => i.id === c.clue_id)!; return <details key={c.clue_id} className="riquadro"><summary className="cursor-pointer px-4 py-3 font-bold">{x.title}{c.read_at && <span className="font-normal text-nebbia"> (letto)</span>}</summary><div className="px-3 pb-4"><VistaIndizio indizio={x} /></div></details> })}</div>
        <h3 className="titolo mt-6 mb-3 text-xl">La sua scheda</h3>
        <SchedaSegreta s={d.schede.find((s) => s.character_id === persona.id)!} />
        <NuovaPassword p={persona} di={di} />
      </Finestra>}
      {azzera && <Finestra titolo="Ricominciare da capo?" chiudi={() => setAzzera(false)}>
        <p className="mb-5 text-lg">Tutti gli indizi inviati spariranno dai telefoni e le note dei giocatori saranno cancellate per sempre.</p>
        <button className="bottone vino w-full" disabled={occupata} onClick={async () => {
          setOccupata(true)
          try { await leggi(supabase.rpc('reset_game')); di('Partita riportata all\'inizio') } catch { di('Non riuscito: riprova') }
          await aggiorna()
          setOccupata(false)
          setAzzera(false)
        }}>Sì, cancella e ricomincia</button>
      </Finestra>}
    </>
  )
}

function NuovaPassword({ p, di }: { p: Personaggio; di: (t: string) => void }) {
  const [password, setPassword] = useState('')
  return (
    <form className="mt-6" onSubmit={async (e) => {
      e.preventDefault()
      try { await leggi(supabase.rpc('set_password', { p_character: p.id, p_password: password.trim() })); di(`Nuova password per ${nomeProprio(p.name)}`); setPassword('') } catch { di('Password non cambiata: servono almeno 6 caratteri') }
    }}>
      <label className="grid gap-1.5 font-bold">Cambia la sua password<input className="campo font-normal" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required autoCapitalize="none" autoComplete="off" /></label>
      <button className="bottone bordo mt-3 w-full">Salva la password</button>
    </form>
  )
}
