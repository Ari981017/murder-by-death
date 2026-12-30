import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_KEY) as string | undefined
export const configurato = Boolean(url && key)
export const supabase = createClient(url || 'http://localhost', key || 'manca', {
  auth: { persistSession: true, autoRefreshToken: true },
})

export const nomeProprio = (n: string) => n.split(' ')[0]
export const ora = (iso: string) => new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
export const ritratto = (id: string) => `/img/personaggi/${id}.jpg`

/** Lancia l'errore di Supabase invece di ignorarlo. */
export async function leggi<T>(richiesta: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await richiesta
  if (error) throw new Error(error.message)
  return data as T
}
