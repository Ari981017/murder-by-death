import { type FormEvent, useState } from 'react'
import { daInstallare } from '../lib/notifiche'
import { supabase } from '../lib/supabase'
import { GuidaIPhone } from './Notifiche'

export function Accesso() {
  const [guida, setGuida] = useState(daInstallare)
  const [nome, setNome] = useState('')
  const [password, setPassword] = useState('')
  const [errore, setErrore] = useState('')
  const [attesa, setAttesa] = useState(false)

  const entra = async (e: FormEvent) => {
    e.preventDefault()
    setAttesa(true)
    setErrore('')
    const { error } = await supabase.auth.signInWithPassword({ email: `${nome.trim().toLowerCase()}@villa-aurora.example`, password: password.trim() })
    if (error) setErrore(error.code === 'invalid_credentials' ? 'Nome o password non corretti.' : 'Non riesco a collegarmi. Riprova tra poco.')
    setAttesa(false)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col">
      <div className="relative h-[34dvh] shrink-0 overflow-hidden">
        <img src="/img/villa.jpg" alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-[#111d31] via-transparent" />
      </div>
      <div className="relative -mt-10 flex-1 px-6 pb-10">
        <p className="etichetta">Villa Aurora, 31 dicembre 2026</p>
        <h1 className="titolo mt-1 text-4xl">La lettera di mezzanotte</h1>
        {guida ? (
          <div className="mt-5">
            <GuidaIPhone />
            <button className="mt-4 w-full py-3 text-nebbia underline" onClick={() => setGuida(false)}>Entra senza notifiche</button>
          </div>
        ) : (
          <form onSubmit={entra} className="mt-6 grid gap-4">
            <label className="grid gap-1.5 font-bold">Il tuo personaggio
              <input className="campo font-normal" value={nome} onChange={(e) => setNome(e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="username" placeholder="per esempio: irene" required />
            </label>
            <label className="grid gap-1.5 font-bold">Password
              <input className="campo font-normal" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </label>
            {errore && <p role="alert" className="rounded-lg bg-vino/40 px-3 py-2">{errore}</p>}
            <button className="bottone oro text-lg" disabled={attesa}>{attesa ? 'Entro…' : 'Entra nella villa'}</button>
          </form>
        )}
      </div>
    </main>
  )
}
