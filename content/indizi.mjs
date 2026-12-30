// Testi degli indizi, uno per uno. Destinatario, 🔑 e significato arrivano da INDIZI.md.
const chat = (chi, messaggi, giorno = '31 dicembre') => ({ chi, giorno, messaggi: messaggi.map(([da, ora, testo, vocale]) => ({ da, ora, testo, ...(vocale && { vocale }) })) })
const taccuino = (di, testo) => ({ di, testo })
const lettera = (testo, firma, data) => ({ testo, firma, ...(data && { data }) })

export const indizi = [
  // Atto 1
  { id: 'P01', atto: 1, titolo: 'Fotografia del festival', stile: 'foto', contenuto: { foto: [{ src: '/img/indizi/festival.jpg', didascalia: 'Festival letterario, luglio 2005' }], testo: 'Claudia, con un ciondolo ovale. Dietro di lei Alberto, Marta e Marcello, con gli occhiali.' } },
  { id: 'P02', atto: 1, titolo: 'Dedica autografa', stile: 'lettera', contenuto: lettera('A M.,\nperché alcune storie meritano di essere vissute prima ancora di essere scritte.', 'Claudia', 'Luglio 2005') },
  { id: 'P03', atto: 1, titolo: 'Messaggio di Alessandro', stile: 'chat', contenuto: chat('Laura e Alessandro', [['Alessandro', '16:18', 'Mamma, devi parlargli. Se firma quel documento, per me è finita. Non può farmi questo dopo tutto quello che mi ha promesso.']]) },
  { id: 'P04', atto: 1, titolo: 'Due attribuzioni', stile: 'documento', contenuto: { intestazione: 'La città senza ombre', sotto: 'Sceneggiatura cinematografica', campi: [['Copione, settembre 2026', 'Autore: Dario Moretti'], ['Bozza di contratto, 28 dicembre 2026', 'Autore: Alberto Moretti']], timbro: 'Non firmata' } },
  { id: 'P38', atto: 1, titolo: 'Proposta cinematografica', stile: 'documento', contenuto: { intestazione: 'Messaggio di posta', campi: [['Da', 'Dario Moretti'], ['A', 'Giulio Santini'], ['Data', '27 dicembre 2026']], testo: 'Se mio padre presenta il progetto a suo nome, mostrerò le bozze originali e farò saltare il contratto. Non può farlo anche a me.' } },
  { id: 'P07', atto: 1, titolo: 'Messaggi di Elia', stile: 'chat', contenuto: chat('Alberto ed Elia', [['Alberto', '18:41', 'Elia, dobbiamo parlare con calma.'], ['Elia', '18:43', "Hai avuto vent'anni. Stasera pagherai per quello che hai fatto a mia madre."], ['Alberto', '18:45', 'Non conosci tutta la storia.']]) },
  { id: 'P08', atto: 1, titolo: 'Bozza di testamento', stile: 'documento', contenuto: { intestazione: 'Testamento di Alberto Moretti', sotto: 'Bozza', testo: 'La quota prevista per Alessandro viene ridotta.\nParte del patrimonio, villa compresa, passa alla Fondazione Moretti, diretta da Elena Moretti.', timbro: 'Non firmata' } },
  { id: 'P09', atto: 1, titolo: 'Riepilogo dei debiti', stile: 'documento', contenuto: { intestazione: 'Alessandro Moretti', sotto: 'Situazione debitoria riservata', campi: [['Esposizione complessiva', '280.000 euro'], ['Stato', 'Richiesta privata di proroga']], testo: 'Allegato. Carte di Alberto Moretti vendute a un antiquario, tra cui «un dattiloscritto del 2005, autore non indicato».' } },
  { id: 'P13', atto: 1, titolo: 'Conversazione tra Adele e Giulio', stile: 'chat', contenuto: chat('Adele e Giulio', [['Giulio', '23:11', 'Non possiamo continuare così. Prima o poi parlerà.'], ['Adele', '23:12', 'Gli ho dato tempo fino a stasera. Domani non sarà più un problema nostro.']], '30 dicembre') },
  { id: 'P14', atto: 1, titolo: 'Accordo editoriale clandestino', stile: 'documento', contenuto: { intestazione: 'Editrice Aurora Nuova', sotto: 'Accordo preliminare, 25 dicembre 2026', campi: [['Collaboratore', 'Pietro Gentile'], ['Oggetto', 'Materiale esclusivo su Alberto Moretti'], ['Compenso', 'Alla consegna del dossier']], timbro: 'Riservato' } },
  { id: 'P15', atto: 1, titolo: 'Manoscritto di Claudia', stile: 'dattiloscritto', contenuto: { titolo: "L'ultima pagina", autore: 'Claudia Ferrante, novembre 2005', testo: 'Ogni casa contiene una stanza che nessuno visita più, e ogni memoria una porta che nessuno ha il coraggio di aprire.', nota: "Lo stesso passaggio è nel romanzo pubblicato da Alberto nel 2006.\nAllegata la ricevuta dell'antiquario: «venditore: Moretti»." } },
  { id: 'P26', atto: 1, titolo: 'Proprietà di Villa Aurora', stile: 'documento', contenuto: { intestazione: 'Villa Aurora', sotto: 'Atto di cessione della quota di proprietà', campi: [['Cede', 'Vittorio Moretti'], ['Acquisisce', 'Alberto Moretti'], ['Testimone', 'Roberto Valenti']], testo: 'Allegata la richiesta di revisione presentata da Vittorio Moretti.', timbro: 'Causa aperta' } },
  { id: 'P39', atto: 1, titolo: 'La musa che non perdona', stile: 'giornale', contenuto: { testata: 'La Gazzetta di Valdoria', titolo: 'Adele Monti, la musa che non perdona', foto: '/img/personaggi/adele.jpg', testo: "L'attrice commenta l'ultimo romanzo di Alberto Moretti: «Ha messo in piazza cose che gli avevo confidato. Prima o poi qualcuno gli presenterà il conto»." } },

  // Atto 2
  { id: 'P05', atto: 2, titolo: 'Appuntamento rinviato', stile: 'chat', contenuto: chat('Giulio e Marcello', [['Giulio', '22:48', 'Riusciamo a parlare del contratto prima del brindisi?'], ['Marcello', '22:51', 'Domani, con calma. Stasera non è aria.'], ['Giulio', '22:52', 'Problemi con Alberto?'], ['Marcello', '22:54', 'Li ha mezza villa, a quanto vedo.']]) },
  { id: 'P10', atto: 2, titolo: 'Fotografia davanti allo studio', stile: 'foto', contenuto: { foto: [{ src: '/img/indizi/elia.jpg', didascalia: 'Corridoio principale' }], testo: "Elia davanti alla porta dello studio. La stampa è ritagliata e non mostra l'ora." } },
  { id: 'P12', atto: 2, titolo: 'Polizza vita', stile: 'documento', contenuto: { intestazione: 'Polizza sulla vita', campi: [['Assicurato', 'Alberto Moretti'], ['Beneficiaria', 'Elena Moretti']], timbro: 'In vigore' } },
  { id: 'P16', atto: 2, titolo: 'Pagamento a Marta', stile: 'documento', contenuto: { intestazione: 'Rinaldi Editore', sotto: 'Registro dei pagamenti, 18 aprile 2006', campi: [['Paga', 'Rinaldi Editore'], ['Riceve', 'Marta De Luca'], ['Importo', '12.000 euro'], ['Causale', 'Anticipo sul primo romanzo'], ['Richiesto da', 'Alberto Moretti'], ['Registrato da', 'Roberto Valenti']] } },
  { id: 'P18', atto: 2, titolo: 'Regali della casa editrice', stile: 'taccuino', contenuto: taccuino('Roberto', 'A una premiazione Alberto, Marcello e Giulio ricevettero gemelli argentati identici. Stasera quelli di Alberto li indossava Alessandro.') },
  { id: 'P23', atto: 2, titolo: 'Registro telefonico', stile: 'documento', contenuto: { intestazione: 'Villa Aurora, telefono fisso', sotto: 'Registro delle chiamate, 31 dicembre 2026', testo: 'Dalle 23:30 alle 23:55: nessuna chiamata.' } },
  { id: 'P29', atto: 2, titolo: 'Minaccia di denuncia', stile: 'chat', contenuto: chat('Alberto e Pietro', [['Alberto', '19:26', 'So che hai copiato i documenti. Se domani quelle pagine finiscono in altre mani, partirà una denuncia.', '0:09']], '30 dicembre') },
  { id: 'P36', atto: 2, titolo: 'Ricordo della visita', stile: 'taccuino', contenuto: taccuino('Vittorio', "Alle 23:20 ho litigato con Alberto nello studio. Venivo dal giardino e avevo le scarpe bagnate. La fotografia era ancora intera, sulla scrivania. Accanto c'era un bicchiere.") },

  // Atto 3
  { id: 'P06', atto: 3, titolo: 'Una vecchia confidenza', stile: 'taccuino', contenuto: taccuino('Laura', 'Nel 2006 Claudia mi disse: «Continuo ad aspettare una risposta che non arriva». Alberto le aveva assicurato che quella persona non voleva più saperne di lei. Non mi disse mai chi fosse.') },
  { id: 'P19', atto: 3, titolo: 'Lettera di Claudia a Marta', stile: 'lettera', contenuto: lettera('Non riesco a capire come tu abbia potuto consegnargli quelle pagine. Ti avevo chiesto soltanto di leggerle, non di decidere del loro destino.', 'Claudia', 'Febbraio 2006') },
  { id: 'P20', atto: 3, titolo: 'Ricordo di un viaggio', stile: 'taccuino', contenuto: taccuino('Vittorio', 'Estate 2005. Lontano dal festival vidi Claudia passeggiare mano nella mano con un uomo. Era distante: capelli scuri, occhiali. Non era Alberto.') },
  { id: 'P21', atto: 3, titolo: 'Ultima revisione', stile: 'taccuino', contenuto: taccuino('Dario', "Alle 23:34 mio padre stava aggiungendo un passaggio all'ultima pagina dell'autobiografia. Mi disse: «Questo non l'ha ancora letto nessuno». Non me lo mostrò.") },
  { id: 'P22', atto: 3, titolo: 'Pagina ritrovata nello studio', stile: 'dattiloscritto', contenuto: { testo: "Per anni ho lasciato che due persone credessero di essere state tradite l'una dall'altra.\n\nNon è stato il libro a separarli, ma una lettera mai consegnata.", nota: 'Foglio trovato a terra, nello studio.' } },
  { id: 'P31', atto: 3, titolo: 'Corrispondenza familiare', stile: 'lettera', contenuto: lettera("Laura,\nti chiedo di non parlare dell'origine del libro. Alessandro ha bisogno di stabilità, e il nostro accordo dipende da questo.", 'Alberto') },
  { id: 'P35', atto: 3, titolo: 'Contratto originario del romanzo', stile: 'documento', contenuto: { intestazione: "L'ultima pagina", sotto: 'Contratto di edizione, 2006', campi: [['Autore', 'Alberto Moretti'], ['Editore', 'Marcello Rinaldi']], testo: "L'autore dichiara alla casa editrice di essere l'unico autore dell'opera." } },
  { id: 'P37', atto: 3, titolo: 'Messaggio di accompagnamento', stile: 'chat', contenuto: { ...chat('Alberto a Marcello, Dario, Vittorio e Marta', [['Alberto', '16:12', 'A ognuno di voi devo una verità. Vi mando le pagine che vi riguardano. Non ho il diritto di chiedervi di perdonarmi.']], '30 dicembre'), nota: 'Gli allegati non si aprono.' } },

  // Atto 4
  { id: 'P17', atto: 4, titolo: 'Una voce prima del brindisi', stile: 'taccuino', contenuto: taccuino('Pietro', "Ore 23:51, salone. Una voce d'uomo alle mie spalle, vicino al camino: «Non è un libro che separa due persone. È una lettera che non arriva». C'era musica e non mi sono voltato. Il corpo non era ancora stato trovato.") },
  { id: 'P24', atto: 4, titolo: 'Fotografie del veglione', stile: 'foto', contenuto: { foto: [{ src: '/img/indizi/brindisi.jpg', didascalia: 'Il tavolo del brindisi', ora: '23:44' }, { src: '/img/indizi/calici.jpg', didascalia: 'Irene con i calici', ora: '23:47' }, { src: '/img/indizi/selfie.jpg', didascalia: 'Vicino al camino, con Marcello e Alessandro', ora: '23:51' }], testo: 'Tre foto dal telefono di Giulio, tutte in salone.' } },
  { id: 'P25', atto: 4, titolo: 'Denuncia programmata', stile: 'documento', contenuto: { intestazione: 'Comunicato stampa', sotto: 'Bozza di Elia Ferrante, 29 dicembre 2026', testo: "Il 2 gennaio renderò pubblici i documenti che dimostrano il contributo di Claudia Ferrante a L'ultima pagina." } },
  { id: 'P27', atto: 4, titolo: 'Separazione', stile: 'documento', contenuto: { intestazione: 'Accordo di separazione', sotto: 'Bozza, 22 dicembre 2026', campi: [['Tra', 'Elena Moretti e Alberto Moretti'], ['Incontro', 'Fissato per gennaio']] } },
  { id: 'P28', atto: 4, titolo: 'Originale della fotografia', stile: 'foto', contenuto: { foto: [{ src: '/img/indizi/elia.jpg', didascalia: '31 dicembre 2026', ora: '23:14' }], testo: "L'originale dello scatto di Elia davanti allo studio." } },
  { id: 'P30', atto: 4, titolo: 'Alibi incompleto', stile: 'taccuino', contenuto: taccuino('Dario', 'Dalle 23:42 alle 23:45 circa ero con Elia nel salone piccolo. Poi ci siamo separati.') },
  { id: 'P32', atto: 4, titolo: 'Ricordo del corridoio', stile: 'taccuino', contenuto: taccuino('Adele', "Dopo le 23:43 mi sono fermata qualche minuto nel corridoio. Sono passati Marcello e, in un altro momento, Alessandro, che era vicino all'archivio. Non ricordo in che ordine, né da quale porta uscisse Marcello.") },
  { id: 'P33', atto: 4, titolo: 'Consegna del fascicolo', stile: 'taccuino', contenuto: taccuino('Irene', "Alle 23:37 ho consegnato ad Alberto, nello studio, l'unica copia dell'ultima versione, appena stampata. Era vivo. Nessun altro ne aveva una.") },
  { id: 'P34', atto: 4, titolo: 'Conversazione completa', stile: 'chat', contenuto: chat('Adele e Giulio', [['Giulio', '23:11', 'Non possiamo continuare così. Prima o poi parlerà.'], ['Adele', '23:12', 'Gli ho dato tempo fino a stasera. Domani non sarà più un problema nostro.'], ['Giulio', '23:14', "Hai già parlato con l'avvocato?"], ['Adele', '23:15', 'Sì, se non ritira quelle pagine partirà la diffida.']], '30 dicembre') },
  { id: 'P40', atto: 4, titolo: "Rumori dall'archivio", stile: 'taccuino', contenuto: taccuino('Marta', "Ero in biblioteca. Dalle 23:40, per una decina di minuti, dall'archivio accanto venivano rumori di cassetti e scatole spostate, quasi senza pausa. Non so chi fosse.") },
]

// Come è arrivato in mano a chi lo riceve.
const origini = {
  P02: 'Trovata in un libro che Claudia aveva prestato a Laura.',
  P03: 'Visto sul telefono di Laura, lasciato su un divano.',
  P12: 'Trovata tra le carte di Alberto, in archivio.',
  P19: 'Copia trovata tra le lettere di Claudia.',
  P25: 'Inviato in anteprima a un giornalista.',
  P29: 'Alberto lo inoltrò al suo editore.',
  P31: "Era in mezzo alle carte comprate dall'antiquario.",
  P35: "Dall'archivio contabile della casa editrice.",
}
for (const x of indizi) if (origini[x.id]) x.contenuto.origine = origini[x.id]

const L = {
  alessandro: "Ti ho lasciato credere che tutto ciò che possiedo un giorno sarebbe stato tuo. È stato il mio errore più grande. Ho trovato tracce delle vendite dei miei originali; non volevo umiliarti davanti a tutti, ma non posso fingere che non sia accaduto. Non voglio che tu passi il resto della vita ad aspettare la morte di qualcun altro.",
  dario: "Non permettere mai a nessuno di appropriarsi delle tue parole. Nemmeno a tuo padre. Ho visto nei tuoi scritti il talento che avrei voluto possedere alla tua età, e invece di incoraggiarti ho cercato di mettergli il mio nome. Domani voglio parlare con te della sceneggiatura. Per una volta dovrò ascoltarti.",
  vittorio: "Ti ho sottratto qualcosa che ti apparteneva. E non mi riferisco soltanto alla villa: ti ho tolto la possibilità di essere considerato un mio pari. Il passato non si riscrive, ma i documenti si possono finalmente leggere insieme. Non ti chiedo di dimenticare. Ti chiedo di concedermi una conversazione.",
  marcello: "Abbiamo costruito insieme qualcosa di straordinario, e nessuno dei due ne conosceva davvero il prezzo. Ci sono verità che non ho avuto il coraggio di dirti. Vorrei farlo prima che l'anno finisca.",
  roberto: "Ci siamo perdonati per molte cose, tranne per quella di cui non abbiamo mai avuto il coraggio di parlare. Laura non apparteneva a nessuno di noi. Ho trasformato il nostro silenzio in una misura del tuo affetto e non è stato giusto. Vorrei che il nuovo anno non iniziasse con un'altra bugia.",
  elia: "Non ho mai saputo trovare le parole per raccontarti chi fosse veramente tua madre. Probabilmente perché, per raccontarti la sua storia, avrei dovuto confessarti la mia. Le pagine che hai trovato non sono frutto di un equivoco. Claudia meritava di essere ascoltata. Io le ho tolto questa possibilità.",
  pietro: "Hai trascorso due anni cercando la verità su di me. Il problema è che hai creduto alle persone sbagliate, e forse anche troppo a te stesso. So delle copie e dell'accordo con l'altro editore. Non confondere il diritto di raccontare una storia con il diritto di sottrarla.",
  giulio: "Interpretare un personaggio è una cosa. Passare la vita fingendo di essere qualcun altro è ben diverso. So della tua collaborazione con Dario e so che mi nascondi altro. Mi hai reso famoso quanto io ho reso famoso te. Questa sera è il momento di smettere di contarci i debiti.",
  elena: "Mi sei rimasta accanto anche quando non avevi più alcun motivo per farlo. Non confonderò la tua pazienza con il tuo amore. Ho letto i documenti della separazione. Non voglio che Dario debba scegliere fra noi. Avrei dovuto lasciarti libera prima.",
  laura: "Hai custodito segreti che non erano tuoi. Non avrei mai dovuto chiedertelo. Abbiamo chiamato protezione ciò che, in fondo, era soltanto paura delle conseguenze. Alessandro ha diritto a una madre, non a una complice. Qualunque cosa accada, non lasciare che siano le mie bugie a decidere per voi.",
  irene: "Se domani qualcuno ti chiederà di distruggere queste pagine, promettimi che non lo farai. Per anni sei stata pagata per custodire i miei segreti. Questa volta ti chiedo di non custodirli. So che Pietro ha avuto accesso ai miei documenti. Non ti assolvo, ma anch'io devo rispondere di ciò che ho fatto.",
  marta: "Claudia meritava un'amica migliore. E io meritavo di essere chiamato con il mio vero nome: un impostore. Per troppo tempo abbiamo cercato le colpe l'uno dell'altra per non guardarci allo specchio. Elia merita una risposta da entrambi.",
  adele: "Ti ho trasformata in una protagonista senza mai chiederti se volessi far parte della mia storia. Ho confuso il diritto di raccontare con il diritto di possedere. So che ti sei rivolta a un avvocato. Vorrei parlarti prima che siano altri a decidere cosa possiamo ancora dirci.",
}
const cap = (s) => s[0].toUpperCase() + s.slice(1)
export const lettere = Object.entries(L).map(([chi, testo], i) => ({
  id: `L${String(i + 1).padStart(2, '0')}`, atto: 3, titolo: `Lettera di Alberto a ${cap(chi)}`, stile: 'lettera', per: chi,
  contenuto: lettera(`${cap(chi)},\n${testo[0].toLowerCase()}${testo.slice(1)}`, 'Alberto', '31 dicembre 2026'),
}))

export const depistaggi = ['P10', 'P12', 'P16', 'P18', 'P29', 'P36']
export const avvertenze = {
  P28: "Invia prima «Fotografia davanti allo studio» (Atto 2): questa è la stessa foto, con l'ora.",
  P17: "Non inviarlo insieme a «Pagina ritrovata nello studio»: lascia passare un po' di tempo.",
  P22: "Non inviarlo insieme a «Una voce prima del brindisi»: lascia passare un po' di tempo.",
  P34: "È il seguito di «Conversazione tra Adele e Giulio» (Atto 1): scagiona Adele.",
  P40: 'Scagiona Alessandro: tienilo per ultimo se vuoi una partita difficile.',
}
