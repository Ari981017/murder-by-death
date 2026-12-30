import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'

/** Tiene aggiornati i dati: tempo reale, ritorno sull'app e controllo periodico di riserva. */
export function useAggiornamento(carica: () => Promise<void>, ogni = 15000) {
  const [errore, setErrore] = useState(false)
  const [pronto, setPronto] = useState(false)
  const inCorso = useRef<Promise<void> | null>(null)
  const ancora = useRef(false)

  const aggiorna = useCallback(async () => {
    if (inCorso.current) {
      ancora.current = true
      return inCorso.current
    }
    inCorso.current = (async () => {
      do {
        ancora.current = false
        try {
          await carica()
          setErrore(false)
          setPronto(true)
        } catch {
          setErrore(true)
        }
      } while (ancora.current)
    })()
    await inCorso.current
    inCorso.current = null
  }, [carica])

  useEffect(() => {
    void aggiorna()
    const canale = supabase
      .channel('consegne')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deliveries' }, () => void aggiorna())
      .on('system', {}, () => void aggiorna())
      .subscribe()
    const visibile = () => document.visibilityState === 'visible' && void aggiorna()
    document.addEventListener('visibilitychange', visibile)
    window.addEventListener('online', visibile)
    const t = setInterval(visibile, ogni)
    return () => {
      void supabase.removeChannel(canale)
      document.removeEventListener('visibilitychange', visibile)
      window.removeEventListener('online', visibile)
      clearInterval(t)
    }
  }, [aggiorna, ogni])

  return { aggiorna, errore, pronto }
}

/** Chi è collegato adesso. I giocatori si annunciano, la narratrice guarda. */
export function usePresenza(io: string) {
  const [collegati, setCollegati] = useState<Set<string>>(new Set())
  useEffect(() => {
    const canale = supabase.channel('presenza', { config: { presence: { key: io } } })
    canale
      .on('presence', { event: 'sync' }, () => setCollegati(new Set(Object.keys(canale.presenceState()))))
      .subscribe((s) => s === 'SUBSCRIBED' && void canale.track({ qui: true }))
    return () => void supabase.removeChannel(canale)
  }, [io])
  return collegati
}
