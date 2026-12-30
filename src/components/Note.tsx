import { useCallback, useEffect, useRef, useState } from 'react'
import { leggi, supabase } from '../lib/supabase'

/** Blocco personale. Salva da solo; se manca la rete tiene la copia sul telefono e riprova. */
export function Note({ utente }: { utente: string }) {
  const chiave = `note-${utente}`
  const [testo, setTesto] = useState<string | null>(null)
  const [stato, setStato] = useState<'salvato' | 'salvo' | 'errore' | 'non-caricate'>('salvato')
  const daSalvare = useRef<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const salva = useCallback(async () => {
    clearTimeout(timer.current)
    const body = daSalvare.current
    if (body === null) return
    try {
      await leggi(supabase.from('notes').upsert({ user_id: utente, body, updated_at: new Date().toISOString() }))
      if (daSalvare.current !== body) return
      daSalvare.current = null
      localStorage.removeItem(chiave)
      setStato('salvato')
    } catch {
      setStato('errore')
      timer.current = setTimeout(() => void salva(), 5000)
    }
  }, [utente, chiave])

  const carica = useCallback(async () => {
    const inSospeso = localStorage.getItem(chiave)
    if (inSospeso !== null) {
      setTesto(inSospeso)
      daSalvare.current = inSospeso
      return salva()
    }
    try {
      const r = await leggi<{ body: string } | null>(supabase.from('notes').select('body').eq('user_id', utente).maybeSingle())
      setTesto(r?.body ?? '')
      setStato('salvato')
    } catch {
      setStato('non-caricate')
    }
  }, [utente, chiave, salva])

  useEffect(() => {
    void carica()
    const nascosta = () => document.visibilityState === 'hidden' && void salva()
    document.addEventListener('visibilitychange', nascosta)
    return () => {
      document.removeEventListener('visibilitychange', nascosta)
      void salva()
    }
  }, [carica, salva])

  return (
    <section>
      <div className="flex items-baseline justify-between"><h1 className="titolo text-3xl">Le mie note</h1><p role="status" className="text-sm text-nebbia">{testo !== null && { salvato: 'Salvato', salvo: 'Salvo…', errore: 'Senza rete: riprovo', 'non-caricate': '' }[stato]}</p></div>
      <p className="mt-1 mb-4 text-nebbia">Le vedi solo tu.</p>
      {testo === null ? (stato === 'non-caricate' ? <button className="bottone bordo" onClick={() => void carica()}>Non riesco a caricarle. Riprova</button> : <p>Un momento…</p>) : (
        <textarea value={testo} maxLength={50000} aria-label="Le mie note" placeholder="Chi mente? Chi era dove?"
          onChange={(e) => {
            setTesto(e.target.value)
            daSalvare.current = e.target.value
            localStorage.setItem(chiave, e.target.value)
            setStato('salvo')
            clearTimeout(timer.current)
            timer.current = setTimeout(() => void salva(), 800)
          }}
          className="min-h-[62dvh] w-full rounded-xl border border-oro/40 bg-[#fdf8e6] p-4 text-lg leading-relaxed text-inchiostro" />
      )}
    </section>
  )
}
