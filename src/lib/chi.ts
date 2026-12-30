/** Chi è ogni personaggio, in due parole. Solo informazioni che tutti conoscono. */
const CHI: Record<string, string> = {
  alessandro: 'Imprenditore, figlio di Alberto e Laura',
  dario: 'Aspirante sceneggiatore, figlio di Alberto ed Elena',
  vittorio: 'Ex imprenditore, fratello di Alberto',
  marcello: 'Editore di Alberto',
  roberto: 'Consulente in pensione, migliore amico di Alberto',
  elia: 'Illustratore, figlio di Claudia Ferrante',
  pietro: 'Giornalista, biografo di Alberto',
  giulio: 'Attore dei film tratti dai romanzi di Alberto',
  elena: 'Direttrice della Fondazione Moretti, moglie di Alberto',
  laura: 'Ex insegnante, ex moglie di Alberto',
  irene: 'Assistente di Alberto',
  marta: 'Scrittrice, rivale di Alberto',
  adele: 'Attrice, musa di Alberto',
}

/** In famiglia la parentela si dice dal punto di vista di chi legge. */
const PER_ME: Record<string, Record<string, string>> = {
  alessandro: { laura: 'Ex insegnante', dario: 'Tuo fratello minore, aspirante sceneggiatore', vittorio: 'Ex imprenditore, fratello di tuo padre', elena: 'Direttrice della Fondazione Moretti, moglie di tuo padre' },
  dario: { elena: 'Direttrice della Fondazione Moretti', alessandro: 'Imprenditore, figlio di tuo padre e di Laura' },
  vittorio: { laura: 'Ex insegnante, ex moglie di tuo fratello', elena: 'Direttrice della Fondazione Moretti, moglie di tuo fratello', alessandro: 'Imprenditore, figlio di tuo fratello' },
  elena: { dario: 'Aspirante sceneggiatore', laura: 'Ex insegnante, ex moglie di tuo marito', vittorio: 'Ex imprenditore, fratello di tuo marito', alessandro: 'Imprenditore, figlio di tuo marito e di Laura' },
  laura: { alessandro: 'Imprenditore', elena: 'Direttrice della Fondazione Moretti, seconda moglie di Alberto', vittorio: 'Ex imprenditore, fratello del tuo ex marito' },
}

export const chiE = (altro: string, io: string) => PER_ME[io]?.[altro] ?? CHI[altro]
