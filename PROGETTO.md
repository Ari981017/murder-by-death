# La lettera di mezzanotte: progetto dell'app

> ⚠️ **Contiene spoiler. Solo per la narratrice.**
> Bozza da rivedere del 29 dicembre 2026. Non è ancora stato costruito nulla.
> Le voci segnate 💡 sono proposte mie, da confermare.

## 1. L'idea

Una web app da telefono, con un solo link per tutti. Si entra con nome utente e password.

- **Narratrice:** vede tutto e invia gli indizi quando vuole.
- **13 giocatori:** vedono il proprio personaggio, gli indizi ricevuti e i materiali comuni.

Il ritmo lo decide la narratrice: nessun indizio successivo parte da solo. Voti e finale si fanno a voce, fuori dall'app.

## 2. Accessi

- Un accesso fisso per ogni personaggio (es. `irene`), più uno per la narratrice.
- Password semplici, decise dalla narratrice.
- Chi interpreta chi si decide fuori dall'app: basta dare a ciascuno le credenziali del suo personaggio.

## 3. Pannello narratrice

**Indizi**, raggruppati per Atto 1, 2, 3 e 4. Gli atti sono solo un'indicazione: non c'è nessun pulsante "atto successivo".

Ogni indizio mostra titolo, contenuto, destinatario previsto dalla storia e tre pulsanti:

| Pulsante | Cosa fa |
|---|---|
| **Invia a Laura** | Lo manda al destinatario previsto |
| **Invia a più persone** | Si scelgono i nomi da un elenco |
| **Invia a tutti** | Lo ricevono tutti e 13 |

Dopo l'invio l'indizio diventa sbiadito, non è più cliccabile e mostra a chi è andato. Per farlo conoscere ad altri, si fa a voce.

- 💡 **Conferma prima dell'invio** ("Inviare a Laura?"), perché non si può annullare.
- 💡 **Simbolo 🔑 sugli indizi indispensabili** (P17, P21, P22, P33): senza questi il caso non si risolve.
- 💡 **Avviso sull'ordine** per le coppie: P10 prima di P28, P13 prima di P34.

**Personaggi:** le 13 schede complete e chi è collegato in quel momento.

**Mappa e scena del crimine:** le stesse dei giocatori.

## 4. Vista giocatore

| Sezione | Contenuto |
|---|---|
| **Il mio personaggio** | Foto, presentazione, segreto, alibi, relazioni, missioni |
| **Indizi** | Quello iniziale e quelli ricevuti, dal più recente, con avviso per i nuovi |
| **Villa** | Mappa ridisegnata e scena del crimine, visibili a tutti da subito |
| **Personaggi** | I 13 ospiti: si toccano per leggere una breve descrizione pubblica, senza segreti |
| **Note** | Blocco personale, salvato in automatico; l'app non lo mostra a nessun altro, narratrice compresa |

**Avvisi:** ad app aperta compare subito un messaggio. A telefono bloccato l'indizio si trova riaprendo l'app; le notifiche vere richiedono più lavoro e le lascerei fuori dalla prima versione.

## 5. Aspetto degli indizi

| Stile | Indizi |
|---|---|
| **Lettera antica** | P02, P19, P31 e le 13 lettere di Alberto |
| **Foto con cornice** (quelle del kit) | P01, P10, P24, P28 |
| **Chat in stile WhatsApp** | P03, P05, P07, P13, P34, P37; P29 come vocale con trascrizione |
| **Documento ufficiale o stampa** | P04, P08, P09, P12, P14, P16, P23, P25, P26, P27, P35, P38 |
| **Pagina di taccuino** (ricordi) | P06, P17, P18, P20, P21, P30, P32, P33, P36 |
| **Dattiloscritto** | P15, P22 |
| **Ritaglio di giornale** | 💡 Nuovo indizio iniziale di Adele |

P11, il gemello, non si invia: è già nella scena del crimine.

## 6. Indizio iniziale 💡

Ognuno parte con un indizio, ma nel kit l'Atto 1 ne prevede solo per 5 personaggi. Propongo di anticiparne altri 7 e scriverne uno nuovo.

| Personaggio | Indizio iniziale | Atto nel kit |
|---|---|---|
| Roberto | P01 Fotografia del festival, 2005 | 1 |
| Marta | P02 Dedica autografa | 1 |
| Laura | P03 Messaggio di Alessandro | 1 |
| Dario | P04 Due attribuzioni | 1 |
| Giulio | P05 Appuntamento rinviato | 1 |
| Irene | P07 Messaggi di Elia | 2 |
| Alessandro | P08 Bozza di testamento | 2 |
| Marcello | P09 Riepilogo dei debiti | 2 |
| Pietro | P13 Conversazione Adele-Giulio | 2 |
| Elena | P14 Accordo editoriale clandestino | 2 |
| Elia | P15 Manoscritto di Claudia | 3 |
| Vittorio | P26 Proprietà di Villa Aurora | 4 |
| Adele | **Da scrivere:** articolo sulla "musa" di Alberto | nuovo |

Alla narratrice restano da inviare **25 indizi e 13 lettere**.

## 7. Correzioni alla storia

La scena del crimine è visibile da subito, quindi il gioco comincia **a corpo già ritrovato**. Gli alibi possono stare nella scheda fin dall'inizio, senza la seconda busta di cui avevamo parlato.

1. **Pietro:** durante il delitto non è più in sala lettura, ma nelle camere degli invitati. Altrimenti smonta subito l'alibi di Marcello.
2. **Orari:** Dario, Elia, Roberto e Laura hanno un alibi "fino alle 23:45 circa", non fino alle 23:46, che è l'ora esatta del delitto.
3. **Marta:** via la frase che le rivela la relazione tra Claudia e Marcello.
4. **Marcello:** la scheda gli dice della frase detta a Pietro alle 23:51 e del gemello perso.
5. **P21:** il passaggio sulla lettera era nuovo e non compariva negli estratti già inviati.
6. **Innocenti:** tutte e 12 le schede dicono chiaramente "non hai ucciso Alberto".
7. **P23:** riporta solo il registro telefonico, senza dare per scontato ciò che Marcello ha dichiarato.
8. **P24:** la foto è un selfie di Giulio.
9. **P10:** via la frase "L'originale sarà disponibile più avanti".
10. **Dario:** sostituire la missione sul contratto, che nel kit non ha risposta.
11. **Stanze:** Adele e Giulio erano nella "Saletta musica", come sulla mappa.

## 8. Tecnologie

- **React, TypeScript, Vite e Tailwind CSS** per l'interfaccia.
- **Supabase** per accessi, dati e invio degli indizi in tempo reale.
- **Netlify** per il link pubblico, collegato a GitHub: a ogni aggiornamento del codice il sito si aggiorna da solo.

Segreti e indizi non inviati restano sul server: il telefono riceve solo ciò che quel giocatore può vedere. Testi della storia e password non finiscono nel codice della pagina.

Il repository resta pubblico, per scelta: può contenere la storia, ma mai le password dei personaggi o le chiavi di Supabase.

## 9. Ordine dei lavori

1. Testi corretti, accessi e vista giocatore.
2. Pannello narratrice e invio degli indizi.
3. Stili degli indizi, mappa nuova e scena del crimine.
4. Note e stato dei collegati.
5. Prova con due o tre telefoni. I PDF corretti restano come riserva.

## 10. Da decidere

- La data della serata: è il 31 dicembre 2026?
- Gli indizi iniziali della sezione 6 vanno bene?
- Extra possibili: messaggio della narratrice a tutti, orologio di gioco, missioni da spuntare.
