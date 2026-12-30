// Crea i file privati (ignorati da git): database completo con password, elenco password, chiavi notifiche.
import { randomInt } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { generateVAPIDKeys } from 'web-push'

if (existsSync('accessi.txt')) throw new Error('accessi.txt esiste già: spostalo prima di crearne altri')
const nomi = ['alessandro', 'dario', 'vittorio', 'marcello', 'roberto', 'elia', 'pietro', 'giulio', 'elena', 'laura', 'irene', 'marta', 'adele', 'narratrice']
const parole = ['calice', 'camino', 'candela', 'cometa', 'cristallo', 'diario', 'enigma', 'festone', 'inchiostro', 'lanterna', 'luna', 'maschera', 'neve', 'ombra', 'orologio', 'penna', 'sigillo', 'specchio', 'stella', 'velluto', 'violino', 'zaffiro']
const accessi = nomi.map((n) => [n, parole.splice(randomInt(parole.length), 1)[0] + randomInt(1000, 9999)])
const migrazioni = readdirSync('supabase/migrations').sort().map((f) => readFileSync(`supabase/migrations/${f}`, 'utf8'))
const chiavi = generateVAPIDKeys()

writeFileSync('accessi-database.sql', [...migrazioni, readFileSync('supabase/seed.sql', 'utf8'), ...accessi.map(([n, p]) => `select public.crea_accesso('${n}', '${p}');`), "notify pgrst, 'reload schema';", ''].join('\n'))
writeFileSync('accessi.txt', `LA LETTERA DI MEZZANOTTE: ACCESSI (non condividere questo file)\n\n${accessi.map(([n, p]) => `${n.padEnd(12)} ${p}`).join('\n')}\n\nVARIABILI PER NETLIFY\n\nVITE_SUPABASE_URL=        (la copi da Supabase)\nVITE_SUPABASE_PUBLISHABLE_KEY=        (la copi da Supabase: quella "publishable")\nVITE_VAPID_PUBLIC_KEY=${chiavi.publicKey}\nVAPID_PRIVATE_KEY=${chiavi.privateKey}\n`)
console.log('Creati accessi-database.sql e accessi.txt')
