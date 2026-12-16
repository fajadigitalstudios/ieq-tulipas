"use client";

import { capaYoutube, usePlayer, type Midia } from "@/components/player";
import { Icone } from "@/components/icone";
import { duracao } from "@/lib/tempo";

/** Lista de uma playlist: tocar tudo ou começar de qualquer item (o resto segue na fila). */
export function ListaTocavel({ itens, duracoes }: { itens: Midia[]; duracoes: (number | null)[] }) {
  const { tocarLista, atual, tocando } = usePlayer();
  const embaralhar = () => {
    const l = [...itens];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    tocarLista(l, 0);
  };
  if (!itens.length) return <p className="text-apagado">Nada nesta playlist ainda.</p>;
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => tocarLista(itens, 0)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-amarelo px-6 font-bold text-texto active:scale-95">
          <Icone nome="play" className="h-5 w-5" /> Tocar tudo
        </button>
        {itens.length > 2 && (
          <button onClick={embaralhar} className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-linha px-5 font-semibold active:scale-95">
            <Icone nome="recomecar" className="h-5 w-5" /> Aleatório
          </button>
        )}
      </div>
      <ol className="mt-5 divide-y divide-linha">
        {itens.map((m, i) => {
          const ativo = atual?.id === m.id && atual?.url === m.url;
          return (
            <li key={`${i}-${m.id ?? m.url}`}>
              <button onClick={() => tocarLista(itens, i)} className="flex w-full items-center gap-3 py-3 text-left hover:bg-suave sm:px-2">
                <span className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-suave">
                  {m.provedor === "youtube" && m.id && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={capaYoutube(m.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                  <span className={`absolute inset-0 grid place-items-center ${ativo ? "bg-black/60 text-amarelo" : "text-white opacity-0"}`}>
                    <Icone nome={ativo && tocando ? "som" : "play"} className="h-5 w-5" />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate font-semibold ${ativo ? "text-vermelho" : ""}`}>{m.titulo}</span>
                  {m.subtitulo && <span className="block truncate text-sm text-apagado">{m.subtitulo}</span>}
                </span>
                {duracoes[i] ? <span className="text-sm text-apagado">{duracao(duracoes[i])}</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
