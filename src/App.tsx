import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'
import { Accesso } from './components/Accesso'
import { Giocatore } from './components/Giocatore'
import { Narratrice } from './components/Narratrice'
import { Attesa } from './components/ui'
import { sbloccaSuono, scollegaTelefono } from './lib/notifiche'
import { configurato, leggi, supabase } from './lib/supabase'
import type { Profilo } from './lib/tipi'

export default function App() {
  const [sessione, setSessione] = useState<Session | null | undefined>()
  const [profilo, setProfilo] = useState<Profilo | null>(null)
  const [errore, setErrore] = useState('')
  const utente = sessione?.user.id

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSessione(s))
    window.addEventListener('pointerdown', sbloccaSuono)
    return () => {
      data.subscription.unsubscribe()
      window.removeEventListener('pointerdown', sbloccaSuono)
    }
  }, [])

  const carica = useCallback(async () => {
    setErrore('')
    if (!utente) return setProfilo(null)
    try {
      const p = await leggi<Profilo | null>(supabase.from('profiles').select().eq('user_id', utente).maybeSingle())
      if (p) setProfilo(p)
      else setErrore('Questo accesso non ha un personaggio. Avvisa la narratrice.')
    } catch {
      setErrore('Non riesco a collegarmi. Controlla la connessione.')
    }
  }, [utente])
  useEffect(() => void carica(), [carica])

  const esci = async () => {
    await scollegaTelefono()
    await supabase.auth.signOut({ scope: 'local' })
  }

  if (!configurato) return <Attesa testo="L'app non è ancora collegata a Supabase." />
  if (sessione === undefined) return <Attesa />
  if (!sessione) return <Accesso />
  if (errore) return (
    <Attesa testo={errore}>
      <button className="bottone oro" onClick={() => void carica()}>Riprova</button>
      <button className="bottone bordo" onClick={() => void esci()}>Esci</button>
    </Attesa>
  )
  if (!profilo || profilo.user_id !== utente) return <Attesa />
  return profilo.is_narrator ? <Narratrice esci={esci} /> : <Giocatore io={profilo.character_id!} utente={profilo.user_id} esci={esci} />
}
