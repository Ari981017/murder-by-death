import { chiE } from '../lib/chi'
import { nomeProprio, ritratto } from '../lib/supabase'
import type { Personaggio, Scheda } from '../lib/tipi'

export const Volto = ({ id, className = 'size-14' }: { id: string; className?: string }) => <img src={ritratto(id)} alt="" loading="lazy" className={`shrink-0 rounded-full border border-oro/50 object-cover ${className}`} />

export const Descrizione = ({ p }: { p: Personaggio }) => (
  <div className="flex items-start gap-4">
    <img src={ritratto(p.id)} alt="" className="w-32 rounded-lg border border-oro/50" />
    <div><p className="etichetta">{p.role}</p><p className="text-nebbia">{p.age} anni</p><p className="mt-2 text-lg leading-snug">{p.description}</p></div>
  </div>
)

export const Galleria = ({ persone, scegli, io }: { persone: Personaggio[]; scegli: (p: Personaggio) => void; io?: string }) => (
  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
    {persone.map((p) => (
      <li key={p.id}><button onClick={() => scegli(p)} className="riquadro h-full w-full overflow-hidden text-left">
        <img src={ritratto(p.id)} alt="" loading="lazy" className="aspect-square w-full object-cover" />
        <span className="block px-3 pt-2 pb-3"><b className="titolo block text-lg">{nomeProprio(p.name)}{p.id === io && ' (tu)'}</b><span className="text-[.95rem] leading-tight text-nebbia">{p.role[0].toUpperCase() + p.role.slice(1)}</span></span>
      </button></li>
    ))}
  </ul>
)

/** Mette in evidenza le parti tra **asterischi**. */
const Testo = ({ t }: { t: string }) => <>{t.split('**').map((x, i) => (i % 2 ? <b key={i} className="text-oro-chiaro">{x}</b> : x))}</>

export const SchedaSegreta = ({ s }: { s: Scheda }) => (
  <div className="grid gap-4">
    {([['La tua storia', s.story], ['Il tuo segreto', s.secret], ['La tua notte', s.night], ['Il tuo alibi', s.alibi]] as const).map(([nome, testo]) => testo && (
      <section key={nome} className="riquadro p-4"><h2 className="etichetta mb-1">{nome}</h2><p className="text-lg leading-snug"><Testo t={testo} /></p></section>
    ))}
    <section className="riquadro p-4">
      <h2 className="etichetta mb-3">I tuoi legami</h2>
      <ul className="grid gap-3.5">{s.bonds.map((b) => <li key={b.chi} className="flex items-start gap-3"><Volto id={b.chi} className="size-12" /><p className="leading-snug"><b className="text-lg text-oro-chiaro capitalize">{b.chi}</b><span className="mb-0.5 block text-[.95rem] text-nebbia">{chiE(b.chi, s.character_id)}</span>{b.testo}</p></li>)}</ul>
    </section>
    <section className="riquadro p-4"><h2 className="etichetta mb-1">Le tue missioni</h2><p className="text-lg leading-snug">{s.missions}</p></section>
  </div>
)
