import { type ReactNode, useEffect, useRef } from 'react'

const TRATTI = {
  persona: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8c.6-3.8 3.8-6 8-6s7.4 2.2 8 6',
  busta: 'M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5',
  casa: 'M4 11 12 4.5 20 11v9h-5.5v-5.5h-5V20H4z',
  gruppo: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 19c.5-3.3 3-5 6.5-5s6 1.7 6.5 5M16 5a3.3 3.3 0 0 1 0 6.3M18 14.3c2 .7 3.2 2.3 3.5 4.7',
  matita: 'M5 19l1-4L16.5 4.5l3 3L9 18zM14.5 6.5l3 3',
  libro: 'M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Zm0 0V20',
  altro: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.5v5M6 14.5v5',
  campana: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4',
  chiudi: 'M6 6l12 12M18 6 6 18',
  avanti: 'M9 5l7 7-7 7',
  condividi: 'M12 15V3.5M8 7l4-3.5L16 7M7 10.5H5V20.5h14v-10h-2',
  puntini: 'M5 12h.01M12 12h.01M19 12h.01',
  aggiungi: 'M4 4h16v16H4zM12 8v8M8 12h8',
  spunta: 'M5 12.5l4.5 4.5L19 7',
  invia: 'M4 12 20 4.5 14.5 20l-3.5-6.5z',
}
export const Icona = ({ nome, className = 'size-6' }: { nome: keyof typeof TRATTI; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={TRATTI[nome]} /></svg>
)

export const Attesa = ({ testo = 'Un momento…', children }: { testo?: string; children?: ReactNode }) => (
  <main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-8 text-center">
    <img src="/icone/192.png" alt="" className="size-20 rounded-2xl" />
    <p className="max-w-xs text-lg text-nebbia">{testo}</p>
    {children && <div className="flex gap-3">{children}</div>}
  </main>
)

/** Finestra sopra la pagina: si chiude con la X, toccando fuori o con Esc. */
export function Finestra({ titolo, chiudi, children }: { titolo: string; chiudi: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])
  return (
    <dialog ref={ref} aria-label={titolo} onCancel={(e) => { e.preventDefault(); chiudi() }} onClick={(e) => e.target === e.currentTarget && chiudi()}
      className="m-auto mb-0 max-h-[92dvh] w-full max-w-xl overflow-visible bg-transparent text-inherit backdrop:bg-black/75 sm:mb-auto">
      <div className="sale flex max-h-[92dvh] flex-col rounded-t-2xl border border-oro/35 bg-notte-2 sm:rounded-2xl">
        <header className="flex items-center gap-3 border-b border-oro/20 py-2 pr-2 pl-5">
          <h2 className="titolo flex-1 text-xl">{titolo}</h2>
          <button className="grid size-12 place-items-center text-nebbia" onClick={chiudi} aria-label="Chiudi"><Icona nome="chiudi" /></button>
        </header>
        <div className="overflow-y-auto overscroll-contain p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </dialog>
  )
}

export type Voce<T extends string> = { id: T; nome: string; icona: keyof typeof TRATTI; numero?: number }
export const Barra = <T extends string>({ voci, attiva, scegli }: { voci: Voce<T>[]; attiva: T; scegli: (v: T) => void }) => (
  <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-oro/25 bg-notte/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
    <div className="mx-auto flex max-w-2xl">
      {voci.map((v) => (
        <button key={v.id} onClick={() => { scegli(v.id); window.scrollTo(0, 0) }} aria-current={attiva === v.id ? 'page' : undefined}
          className={`relative flex min-h-15 flex-1 flex-col items-center justify-center gap-0.5 text-[.76rem] font-bold ${attiva === v.id ? 'text-oro' : 'text-nebbia'}`}>
          <Icona nome={v.icona} />
          {v.nome}
          {!!v.numero && <span className="absolute top-1 left-[calc(50%+.5rem)] grid h-5 min-w-5 place-items-center rounded-full bg-vino px-1 text-xs text-white" aria-label={`${v.numero} nuovi`}>{v.numero}</span>}
        </button>
      ))}
    </div>
  </nav>
)

export const SenzaRete = () => (
  <p role="status" className="sticky top-0 z-20 bg-vino px-4 py-1.5 text-center text-sm font-bold">Connessione assente: riprovo da solo…</p>
)
