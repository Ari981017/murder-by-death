// Legge STORIA.md, INDIZI.md e content/ e scrive supabase/seed.sql.
import { readFileSync, writeFileSync } from 'node:fs'
import { indizi, lettere, depistaggi, avvertenze } from '../content/indizi.mjs'

const leggi = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
const pulisci = (s) => s.replaceAll('🆕 ', '').replaceAll('🆕', '').trim()
const q = (v) => (v == null ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v) : `'${(typeof v === 'object' ? JSON.stringify(v) : v).replaceAll("'", "''")}'`)
const errore = (m) => { throw new Error(m) }

const storia = leggi('STORIA.md')
const guida = leggi('INDIZI.md')
const sezione = (t, n) => t.split(/^(?=## )/m).find((s) => s.startsWith(`## ${n}.`)) ?? errore(`manca la sezione ${n}`)

// Nell'app i codici non si vedono: al loro posto va il titolo.
const titoli = new Map([...indizi.map((x) => [x.id, `«${x.titolo}»`]), ['P11', 'il gemello'], ['R1', 'il gemello'], ['R4', 'il testamento strappato']])
const senzaCodici = (s) => s && s.replace(/\b([PR]\d\d?)(\/(?=[PR]\d))?/g, (m, id, barra) => (titoli.has(id) ? titoli.get(id) + (barra ? ', ' : '') : m))

const personaggi = sezione(storia, 5).split(/^(?=### )/m).slice(1).map((s, i) => {
  const [, nome, eta, ruolo] = s.match(/^### (.+), (\d+) anni, (.+)$/m)
  const campo = (c, serve = true) => {
    const m = s.match(new RegExp(`^- \\*\\*${c}:\\*\\* (.+)$`, 'm'))
    if (!m && serve) errore(`${nome}: manca "${c}"`)
    return m ? pulisci(m[1]) : null
  }
  const maiuscola = (t) => t && t[0].toUpperCase() + t.slice(1)
  return {
    id: nome.split(' ')[0].toLowerCase(), i, nome, eta: +eta, ruolo,
    pubblico: maiuscola(campo('Pubblico')), storia: campo('La tua storia'), segreto: maiuscola(campo('Il tuo segreto')),
    notte: maiuscola(campo('La tua notte')), alibi: maiuscola(campo('Il tuo alibi', false)), missioni: maiuscola(campo('Missioni')),
    legami: [...s.matchAll(/^ {2}- \*\*(\w+):\*\* (.+)$/gm)].map((m) => ({ chi: m[1].toLowerCase(), testo: maiuscola(pulisci(m[2])) })),
  }
})
if (personaggi.length !== 13) errore('i personaggi devono essere 13')

const righe = new Map([...sezione(guida, 4).matchAll(/^\| \*\*(P\d\d)\*\* ?([^|]*)\| (\w+) \|/gm)].map((m) => [m[1], { chiave: m[2].includes('🔑'), chi: m[3].toLowerCase() }]))
const sensi = new Map([...sezione(guida, 5).matchAll(/^\| \*\*(P\d\d)\*\* \| (.+?) \| (.+?) \| (.+?) \|$/gm)].map((m) => [m[1], m.slice(2, 5)]))
if (righe.size !== indizi.length || indizi.some((x) => !righe.has(x.id) || !sensi.has(x.id))) errore('INDIZI.md e content/indizi.mjs non coincidono')

const out = ['-- Generato da "npm run seed". Non modificare a mano.', 'begin;']
const tab = (nome, colonne, valori, chiave) => {
  const cols = colonne.split(', ')
  out.push(`insert into public.${nome} (${colonne}) values\n${valori.map((v) => `  (${v.map(q).join(', ')})`).join(',\n')}\non conflict (${chiave}) do update set ${cols.filter((c) => c !== chiave).map((c) => `${c} = excluded.${c}`).join(', ')};`)
}
tab('characters', 'id, position, name, age, role, description', personaggi.map((p) => [p.id, p.i, p.nome, p.eta, p.ruolo, p.pubblico]), 'id')
tab('character_secrets', 'character_id, story, secret, night, alibi, bonds, missions', personaggi.map((p) => [p.id, p.storia, p.segreto, p.notte, p.alibi, p.legami, p.missioni]), 'character_id')
const tutti = [...indizi, ...lettere]
tab('clues', 'id, position, act, title, style, content', tutti.map((x, i) => [x.id, i, x.atto, x.titolo, x.stile, x.contenuto]), 'id')
tab('clue_guide', 'clue_id, suggested_character, is_key, is_decoy, is_initial, seems, means, involves, warning', tutti.map((x) => {
  const r = righe.get(x.id), s = sensi.get(x.id) ?? [null, null, null]
  return [x.id, x.per ?? r.chi, r?.chiave ?? false, depistaggi.includes(x.id), x.atto === 1, ...s.map(senzaCodici), senzaCodici(avvertenze[x.id] ?? null)]
}), 'clue_id')
const corpo = (testo, n) => senzaCodici(pulisci(sezione(testo, n).replace(/^## .*\n/, '').replace(/^\| R(\d) /gm, '| $1 '))).replace(/ {2,}/g, ' ')
tab('narrator_docs', 'id, position, title, body', [
  ['storia', 1, 'Premessa da leggere a tutti', corpo(storia, 1)], ['regia', 2, 'Come condurre la serata', corpo(guida, 3)],
  ['passato', 3, 'Cosa ha fatto Alberto', corpo(storia, 2)], ['notte', 4, 'La notte del delitto', corpo(storia, 3)],
  ['scena', 5, 'La scena del crimine', corpo(storia, 4)], ['soluzione', 6, 'Come si risolve', corpo(guida, 2)],
  ['finale', 7, 'Il finale da leggere', corpo(storia, 7)],
], 'id')
out.push('insert into public.deliveries (clue_id, character_id)\n  select clue_id, suggested_character from public.clue_guide where is_initial\non conflict do nothing;', 'commit;', '')
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), out.join('\n\n'))
console.log(`${personaggi.length} personaggi, ${indizi.length} indizi, ${lettere.length} lettere`)
