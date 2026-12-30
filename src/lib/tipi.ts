export type Personaggio = { id: string; position: number; name: string; age: number; role: string; description: string }
export type Scheda = {
  character_id: string; story: string; secret: string; night: string; alibi: string | null
  bonds: { chi: string; testo: string }[]; missions: string
}
export type Messaggio = { da: string; ora: string; testo: string; vocale?: string }
export type Contenuto =
  | { style: 'foto'; content: { foto: { src: string; didascalia: string; ora?: string }[]; testo: string } }
  | { style: 'lettera'; content: { testo: string; firma: string; data?: string } }
  | { style: 'chat'; content: { chi: string; giorno: string; messaggi: Messaggio[]; nota?: string } }
  | { style: 'documento'; content: { intestazione: string; sotto?: string; campi?: [string, string][]; testo?: string; timbro?: string } }
  | { style: 'taccuino'; content: { di: string; testo: string } }
  | { style: 'dattiloscritto'; content: { titolo?: string; autore?: string; testo: string; nota?: string } }
  | { style: 'giornale'; content: { testata: string; titolo: string; foto: string; testo: string } }
export type Indizio = { id: string; position: number; act: number; title: string } & Contenuto & { content: { origine?: string } }
export type Guida = {
  clue_id: string; suggested_character: string; is_key: boolean; is_decoy: boolean; is_initial: boolean
  seems: string | null; means: string | null; involves: string | null; warning: string | null
}
export type Consegna = { clue_id: string; character_id: string; sent_at: string; read_at: string | null }
export type Documento = { id: string; position: number; title: string; body: string }
export type Profilo = { user_id: string; character_id: string | null; is_narrator: boolean }
