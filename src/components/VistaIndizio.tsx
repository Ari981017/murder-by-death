import type { Contenuto, Indizio } from '../lib/tipi'

export const NOMI_STILE: Record<Contenuto['style'], string> = {
  foto: 'Fotografia', lettera: 'Lettera', chat: 'Messaggi', documento: 'Documento', taccuino: 'Taccuino', dattiloscritto: 'Dattiloscritto', giornale: 'Ritaglio di giornale',
}

const Foto = ({ src, didascalia, ora, i }: { src: string; didascalia: string; ora?: string; i: number }) => (
  <figure className={`foglio istantanea ${i % 2 ? 'rotate-1' : '-rotate-1'}`}>
    <div className="relative">
      <img src={src} alt={didascalia} className="aspect-square w-full object-cover" />
      {ora && <span className="absolute right-2 bottom-1.5 font-macchina text-lg text-[#ffb84d] [text-shadow:0_0_4px_#000]">{ora}</span>}
    </div>
    <figcaption className="pt-2 text-center font-mano text-2xl leading-tight">{didascalia}</figcaption>
  </figure>
)

export const VistaIndizio = ({ indizio }: { indizio: Indizio }) => (
  <>
    <Oggetto indizio={indizio} />
    {indizio.content.origine && <p className="mt-4 text-nebbia">{indizio.content.origine}</p>}
  </>
)

/** Ogni indizio ha l'aspetto dell'oggetto che è. */
function Oggetto({ indizio: x }: { indizio: Indizio }) {
  switch (x.style) {
    case 'foto':
      return <div className="grid gap-5 px-1">{x.content.foto.map((f, i) => <Foto key={f.src + f.ora} {...f} i={i} />)}<p className="text-lg whitespace-pre-line">{x.content.testo}</p></div>
    case 'lettera':
      return (
        <article className="foglio lettera">
          {x.content.data && <p className="mb-4 text-right text-lg">{x.content.data}</p>}
          <p className="whitespace-pre-line">{x.content.testo}</p>
          <p className="mt-4 pr-3 text-right font-mano text-4xl not-italic">{x.content.firma}</p>
        </article>
      )
    case 'chat': {
      const io = x.content.messaggi.length > 1 ? x.content.messaggi.at(-1)!.da : null
      return (
        <article className="foglio overflow-hidden rounded-xl bg-[#ece5dc]">
          <header className="flex items-center gap-3 bg-[#1f5c50] px-4 py-3 text-white">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/20 text-lg font-bold">{x.content.chi[0]}</span>
            <b className="leading-tight">{x.content.chi}</b>
          </header>
          <div className="grid gap-2 p-3">
            <p className="justify-self-center rounded-md bg-white/75 px-3 py-0.5 text-sm">{x.content.giorno}</p>
            {x.content.messaggi.map((m) => (
              <div key={m.ora} className={`max-w-[84%] rounded-xl px-3 pt-1.5 pb-1 shadow-sm ${m.da === io ? 'justify-self-end rounded-tr-none bg-[#d8f5c8]' : 'justify-self-start rounded-tl-none bg-white'}`}>
                <b className="text-sm text-[#1f5c50]">{m.da}</b>
                {m.vocale && <p className="flex items-center gap-2 py-1 text-sm text-black/60"><span className="text-xl leading-none text-[#1f5c50]">▶</span><span className="h-4 w-32 bg-[repeating-linear-gradient(90deg,#1f5c50_0_2px,#0000_2px_5px)] [mask:radial-gradient(#000,#0002)]" />{m.vocale}</p>}
                <p className="leading-snug">{m.vocale && <i className="text-black/60">Trascrizione: </i>}{m.testo}</p>
                <p className="text-right text-xs text-black/60">{m.ora}</p>
              </div>
            ))}
          </div>
          {x.content.nota && <p className="border-t border-black/10 px-4 py-3 leading-snug whitespace-pre-line">{x.content.nota}</p>}
        </article>
      )
    }
    case 'documento':
      return (
        <article className="foglio documento">
          <h3 className="font-titolo text-2xl leading-tight font-bold">{x.content.intestazione}</h3>
          {x.content.sotto && <p className="mt-1 text-black/65">{x.content.sotto}</p>}
          {x.content.campi && <dl className="mt-4 border-t border-black/20">{x.content.campi.map(([k, v]) => <div key={k} className="border-b border-black/15 py-2"><dt className="text-sm text-black/65">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>}
          {x.content.testo && <p className="mt-4 whitespace-pre-line">{x.content.testo}</p>}
          {x.content.timbro && <p className="mt-6 mr-2 ml-auto w-fit -rotate-6 rounded border-3 border-vino/75 px-3 py-0.5 font-macchina text-lg text-vino/85 uppercase">{x.content.timbro}</p>}
        </article>
      )
    case 'taccuino':
      return <article className="foglio taccuino"><p className="absolute top-1.5 left-12 font-testo text-sm leading-6 text-black/55">Dal taccuino di {x.content.di}</p><p>{x.content.testo}</p></article>
    case 'dattiloscritto':
      return (
        <article className="foglio macchina">
          {x.content.titolo && <h3 className="text-center text-xl underline underline-offset-4">{x.content.titolo}</h3>}
          {x.content.autore && <p className="mb-6 text-center text-base">{x.content.autore}</p>}
          <p className="whitespace-pre-line">{x.content.testo}</p>
          {x.content.nota && <p className="mt-6 border-t border-dashed border-black/40 pt-3 font-testo text-base leading-snug whitespace-pre-line">{x.content.nota}</p>}
        </article>
      )
    case 'giornale':
      return (
        <article className="foglio giornale">
          <p className="border-y-3 border-double border-black/70 py-1 text-center font-titolo text-lg font-bold">{x.content.testata}</p>
          <h3 className="mt-3 font-titolo text-3xl leading-[1.08] font-bold">{x.content.titolo}</h3>
          <img src={x.content.foto} alt="" className="float-left mt-3 mr-3 mb-1 w-2/5 contrast-110 grayscale" />
          <p className="mt-3 text-xl leading-snug">{x.content.testo}</p>
          <div className="clear-both" />
        </article>
      )
  }
}
