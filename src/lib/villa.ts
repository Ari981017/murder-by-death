/** Posizioni in percentuale sulle immagini delle mappe. Tutto ciò che è qui è pubblico. */
export type Stanza = { nome: string; breve?: string; x: number; y: number; w: number; h: number }
const riga = (nomi: [string, string?][], y: number, h: number, colonne: number[][]): Stanza[] => nomi.map(([nome, breve], i) => ({ nome, breve, x: colonne[i][0], w: colonne[i][1], y, h }))
const quattro = [[3, 23.5], [27, 23.5], [50.5, 23.5], [74, 23.5]], due = [[2.7, 47.5], [50.5, 47.3]]

export const PIANI = {
  terra: { nome: 'Piano terra', src: '/img/mappe/terra.jpg', stanze: [
    { nome: 'Giardino e terrazza', x: 3, y: 1, w: 94, h: 9 },
    ...riga([['Studio di Alberto', 'Studio'], ['Sala lettura'], ['Biblioteca'], ['Archivio amministrativo', 'Archivio']], 10, 25, quattro),
    { nome: 'Corridoio principale', breve: 'Corridoio', x: 3, y: 35, w: 94, h: 11 },
    ...riga([['Sala musica'], ['Saletta musica'], ['Salone piccolo'], ['Salone grande']], 46, 23.5, quattro),
    ...riga([['Ingresso'], ['Sala da pranzo', 'Pranzo'], ['Cucina'], ['Scala al piano superiore', 'Scala']], 70, 26.5, quattro),
  ] as Stanza[] },
  superiore: { nome: 'Piano superiore', src: '/img/mappe/superiore.jpg', stanze: [
    ...riga([['Camera di Elena'], ['Camera degli ospiti']], 9.5, 27, due),
    { nome: 'Disimpegno', x: 3, y: 37, w: 94, h: 11.5 },
    ...riga([['Camere degli invitati'], ['Scala al piano terra']], 49, 47, due),
  ] as Stanza[] },
}

export const REPERTI = [
  { n: 1, nome: 'Gemello argentato', testo: 'Sul pavimento. Nessuna incisione.', src: '/img/reperti/r1.jpg', x: 54, y: 59.5 },
  { n: 2, nome: 'Impronte bagnate', testo: 'Vicino alla portafinestra. Non si capisce di chi siano.', src: '/img/reperti/r2.jpg', x: 50.5, y: 26 },
  { n: 3, nome: 'Bicchiere di whisky', testo: 'Sulla scrivania, con tracce di rossetto.', src: '/img/reperti/r3.jpg', x: 76, y: 47 },
  { n: 4, nome: 'Testamento strappato', testo: 'Frammenti di una vecchia bozza, nel cestino.', src: '/img/reperti/r4.jpg', x: 86.5, y: 76.5 },
  { n: 5, nome: 'Cassetto aperto', testo: "Carte fuori posto. Il fascicolo dell'autobiografia è sparito.", src: '/img/reperti/r5.jpg', x: 82, y: 56 },
  { n: 6, nome: 'Fotografia rotta', testo: 'Un evento letterario del 2005. Il vetro è incrinato.', src: '/img/reperti/r6.jpg', x: 28.5, y: 75 },
  { n: 7, nome: 'Premio di bronzo', testo: "È l'arma del delitto. Alberto lo vinse con L'ultima pagina. Qualcuno lo ha ripulito.", src: '/img/reperti/r7.jpg', x: 72, y: 70 },
]
