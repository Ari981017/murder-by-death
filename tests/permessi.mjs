// Prova i permessi con accessi veri, su un Supabase LOCALE. Azzera la partita!
// Uso: SUPABASE_URL=... SUPABASE_KEY=... node tests/permessi.mjs
import { createClient } from '@supabase/supabase-js'
const url = process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321'
if (!/127\.0\.0\.1|localhost/.test(url)) throw new Error('Solo in locale: questa prova azzera la partita')
let ko = 0
const ok = (nome, vero, extra = '') => { if (!vero) ko++; console.log(vero ? '✓' : '✗ ERRORE', nome, vero ? '' : extra) }
const nuovo = () => createClient(url, process.env.SUPABASE_KEY, { auth: { persistSession: false } })
const entra = async (n) => {
  const s = nuovo()
  const { error } = await s.auth.signInWithPassword({ email: `${n}@villa-aurora.example`, password: `${n}-prova` })
  if (error) throw new Error(`${n}: ${error.message}`)
  return s
}
const n = await entra('narratrice'), laura = await entra('laura'), marcello = await entra('marcello'), anon = nuovo()
ok('la narratrice azzera', !(await n.rpc('reset_game')).error)

for (const t of ['characters', 'character_secrets', 'clues', 'clue_guide', 'narrator_docs', 'deliveries', 'notes', 'push_subscriptions', 'profiles']) {
  const { data } = await anon.from(t).select()
  ok(`senza accesso: niente da ${t}`, !data?.length, JSON.stringify(data)?.slice(0, 80))
}
const sconosciuto = nuovo()
const reg = await sconosciuto.auth.signUp({ email: `x${Date.now()}@example.com`, password: 'qualcosa1' })
if (reg.data.session) for (const t of ['characters', 'character_secrets', 'clues', 'clue_guide', 'narrator_docs', 'deliveries'])
  ok(`chi si registra da solo: niente da ${t}`, !(await sconosciuto.from(t).select()).data?.length)
else ok('nessuno può registrarsi da solo', true)

ok('narratrice: 13 schede', (await n.from('character_secrets').select()).data.length === 13)
ok('narratrice: 52 indizi', (await n.from('clues').select()).data.length === 52)
const schede = (await laura.from('character_secrets').select()).data
ok('Laura vede solo la sua scheda', schede.length === 1 && schede[0].character_id === 'laura')
ok('Laura vede solo il suo indizio iniziale', (await laura.from('clues').select()).data.map((c) => c.id).join() === 'P03')
ok('Laura vede solo le sue consegne', (await laura.from('deliveries').select()).data.length === 1)
ok('Laura non vede la guida', !(await laura.from('clue_guide').select()).data?.length)
ok('Laura non vede la soluzione', !(await laura.from('narrator_docs').select()).data?.length)
ok('Laura vede i 13 personaggi pubblici', (await laura.from('characters').select()).data.length === 13)
ok('Laura non può inviare', !!(await laura.rpc('send_clue', { p_clue: 'P22', p_characters: ['laura'] })).error)
ok('Laura non può darsi un indizio', !!(await laura.from('deliveries').insert({ clue_id: 'P22', character_id: 'laura' })).error)
ok('Laura non può azzerare', !!(await laura.rpc('reset_game')).error)
ok('Laura non può cambiare password', !!(await laura.rpc('set_password', { p_character: 'marcello', p_password: 'abcdef' })).error)
ok('Laura non può creare accessi', !!(await laura.rpc('crea_accesso', { p_nome: 'narratrice', p_password: 'abcdef' })).error)
await laura.from('profiles').update({ is_narrator: true }).eq('character_id', 'laura')
ok('Laura non può promuoversi', (await laura.rpc('is_narrator')).data === false)

// Tempo reale
const arrivi = { laura: 0, marcello: 0 }
for (const [k, s] of [['laura', laura], ['marcello', marcello]]) {
  await new Promise((r, j) => { s.channel('consegne').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'deliveries' }, () => arrivi[k]++).on('system', {}, (m) => m.status === 'ok' && r()).subscribe((st) => st === 'CHANNEL_ERROR' && j(new Error('realtime'))) })
}
await new Promise((r) => setTimeout(r, 1000))
const due = await Promise.all([n.rpc('send_clue', { p_clue: 'P22', p_characters: ['laura'] }), n.rpc('send_clue', { p_clue: 'P22', p_characters: ['laura'] })])
ok('due tocchi insieme: un solo invio', due.filter((x) => !x.error).length === 1)
await new Promise((r) => setTimeout(r, 2000))
ok('Laura riceve in tempo reale', arrivi.laura === 1, arrivi.laura)
ok('Marcello non riceve nulla', arrivi.marcello === 0, arrivi.marcello)
const altri = await n.rpc('send_clue', { p_clue: 'P22', p_characters: ['laura', 'irene'] })
ok('invio ad altri: solo a chi non ce l\'ha', altri.data?.join() === 'irene', JSON.stringify(altri))
ok('Laura ora legge P22', (await laura.from('clues').select().eq('id', 'P22')).data.length === 1)
ok('Marcello non legge P22', (await marcello.from('clues').select().eq('id', 'P22')).data.length === 0)
await laura.rpc('mark_read', { p_clue: 'P22' })
ok('la narratrice vede che è stato letto', !!(await n.from('deliveries').select().eq('clue_id', 'P22').eq('character_id', 'laura')).data[0].read_at)
const tutti = (await n.from('characters').select('id')).data.map((c) => c.id)
ok('invio a tutti', (await n.rpc('send_clue', { p_clue: 'P23', p_characters: tutti })).data?.length === 13)
ok('invio senza destinatari rifiutato', !!(await n.rpc('send_clue', { p_clue: 'P05', p_characters: [] })).error)
ok('13 lettere', (await n.rpc('send_letters')).data.length === 13)
ok('lettere non doppie', (await n.rpc('send_letters')).data.length === 0)

// Note
const uid = (await laura.auth.getUser()).data.user.id
ok('Laura salva le note', !(await laura.from('notes').upsert({ user_id: uid, body: 'sospetto Pietro' })).error)
ok('la narratrice non legge le note', (await n.from('notes').select()).data.length === 0)
ok('Marcello non scrive nelle note di Laura', !!(await marcello.from('notes').upsert({ user_id: uid, body: 'x' })).error)

// Notifiche e password
await laura.rpc('save_push', { p_endpoint: 'https://push.example/1', p_p256dh: 'a', p_auth: 'b' })
ok('Marcello non vede il telefono di Laura', (await marcello.from('push_subscriptions').select()).data.length === 0)
await marcello.rpc('save_push', { p_endpoint: 'https://push.example/1', p_p256dh: 'a', p_auth: 'b' })
ok('stesso telefono, nuovo personaggio', (await n.from('push_subscriptions').select()).data[0].character_id === 'marcello')
await n.from('push_subscriptions').delete().eq('endpoint', 'https://push.example/1')
ok('nuova password', !(await n.rpc('set_password', { p_character: 'elia', p_password: 'nuova-chiave' })).error && !(await nuovo().auth.signInWithPassword({ email: 'elia@villa-aurora.example', password: 'nuova-chiave' })).error)
await n.rpc('set_password', { p_character: 'elia', p_password: 'elia-prova' })
ok('azzera tutto', !(await n.rpc('reset_game')).error && (await n.from('deliveries').select()).data.length === 13)
console.log(ko ? `\n${ko} ERRORI` : '\nTutto a posto')
process.exit(ko ? 1 : 0)
