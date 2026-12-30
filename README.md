# La lettera di mezzanotte

App per una cena con delitto, 13 personaggi e una narratrice. **Questo repository contiene la soluzione: chi gioca non deve leggerlo.**

- `STORIA.md`, `INDIZI.md`: storia, schede e indizi. `content/indizi.mjs`: i testi mostrati nell'app.
- `src/`: app (React). `netlify/functions/avvisa.mts`: notifiche. `supabase/migrations/`: tabelle e permessi.

## Mettere l'app online

1. **Supabase**: crea un progetto, apri *SQL Editor*, incolla tutto `accessi-database.sql` e premi *Run*.
2. In *Project Settings > API Keys* copia la chiave *publishable*; in *Data API* copia l'indirizzo del progetto.
3. **Netlify**: *Add new project > Import from GitHub* e scegli questo repository e il ramo con l'app.
4. In *Environment variables* inserisci le quattro variabili elencate in `accessi.txt`, poi fai partire il deploy.
5. Apri il sito, entra come `narratrice` e poi, da un altro telefono, come un personaggio.

`accessi-database.sql` e `accessi.txt` sono privati: si creano con `npm run seed && npm run accessi` e git li ignora.

## In locale

`npm install`, `npx supabase start`, copia `.env.example` in `.env.local`, poi `npm run dev`. Prova dei permessi: `node tests/permessi.mjs` (azzera la partita, solo in locale; usa password di prova `nome-prova`).
