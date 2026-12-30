import { useState } from 'react'
import { PIANI, REPERTI, type Stanza } from '../lib/villa'
import { Finestra } from './ui'

type Vista = 'terra' | 'superiore' | 'scena'
const VISTE: [Vista, string][] = [['terra', 'Piano terra'], ['superiore', 'Piano superiore'], ['scena', 'Scena del crimine']]

/** Ingrandisce una sola stanza della mappa. */
const Zoom = ({ src, s }: { src: string; s: Stanza }) => (
  <div role="img" aria-label={s.nome} className="w-full rounded-lg border border-oro/40"
    style={{ aspectRatio: `${s.w * 4} / ${s.h * 3}`, backgroundImage: `url(${src})`, backgroundSize: `${1e4 / s.w}% ${1e4 / s.h}%`, backgroundPosition: `${(s.x / (100 - s.w)) * 100}% ${(s.y / (100 - s.h)) * 100}%` }} />
)

export function Villa() {
  const [vista, setVista] = useState<Vista>('scena')
  const [stanza, setStanza] = useState<Stanza | null>(null)
  const [reperto, setReperto] = useState<(typeof REPERTI)[number] | null>(null)
  const piano = vista === 'scena' ? null : PIANI[vista]

  return (
    <section>
      <h1 className="titolo text-3xl">Villa Aurora</h1>
      <div className="my-4 grid grid-cols-3 gap-1 rounded-xl bg-notte-2 p-1">
        {VISTE.map(([v, nome]) => <button key={v} aria-pressed={vista === v} onClick={() => setVista(v)} className={`min-h-12 rounded-lg px-1 text-[.92rem] leading-tight font-bold ${vista === v ? 'bg-oro text-notte' : 'text-nebbia'}`}>{nome}</button>)}
      </div>

      {piano && <>
        <div className="relative -mx-4 sm:mx-0">
          <img src={piano.src} alt={`Mappa: ${piano.nome}`} className="aspect-4/3 w-full sm:rounded-xl" />
          {piano.stanze.map((s) => (
            <button key={s.nome} onClick={() => setStanza(s)} aria-label={s.nome} className="absolute flex items-end justify-center pb-[1.2%]" style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%` }}>
              <span className="rounded bg-notte/85 px-1.5 py-0.5 text-[clamp(.64rem,2.6vw,.95rem)] leading-tight font-bold text-oro-chiaro">{s.breve ?? s.nome}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-nebbia">Tocca una stanza per ingrandirla.</p>
      </>}

      {vista === 'scena' && <>
        <p className="mb-4 text-lg">Alberto Moretti è stato trovato alle 23:55 nel suo studio, a terra accanto alla scrivania, colpito alla testa. Fuori nevica: la strada è chiusa e dalle 23:00 i cellulari non hanno rete. Funziona solo il telefono fisso.</p>
        <div className="relative -mx-4 sm:mx-0">
          <img src="/img/mappe/studio.jpg" alt="Lo studio di Alberto visto dall'alto" className="aspect-4/3 w-full sm:rounded-xl" />
          {REPERTI.map((r) => (
            <button key={r.n} onClick={() => setReperto(r)} aria-label={r.nome} className="absolute grid size-11 -translate-1/2 place-items-center" style={{ left: `${r.x}%`, top: `${r.y}%` }}>
              <span className="grid size-7 -translate-y-4 place-items-center rounded-full border-2 border-notte bg-oro font-bold text-notte shadow-lg shadow-black">{r.n}</span>
            </button>
          ))}
        </div>
        <ul className="mt-5 grid gap-3">
          {REPERTI.map((r) => (
            <li key={r.n}><button onClick={() => setReperto(r)} className="riquadro flex w-full items-center gap-3 overflow-hidden text-left">
              <img src={r.src} alt="" className="size-20 shrink-0 object-cover" />
              <span className="py-2 pr-3"><b className="text-oro-chiaro">{r.n}. {r.nome}</b><span className="block leading-snug">{r.testo}</span></span>
            </button></li>
          ))}
        </ul>
      </>}

      {stanza && piano && <Finestra titolo={stanza.nome} chiudi={() => setStanza(null)}><Zoom src={piano.src} s={stanza} /></Finestra>}
      {reperto && <Finestra titolo={reperto.nome} chiudi={() => setReperto(null)}><img src={reperto.src} alt={reperto.nome} className="w-full rounded-lg" /><p className="mt-4 text-lg">{reperto.testo}</p></Finestra>}
    </section>
  )
}
