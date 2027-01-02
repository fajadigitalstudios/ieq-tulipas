"use client";

import { useState } from "react";
import { usePlayer, type Midia } from "@/components/player";
import { capaYoutube } from "@/lib/youtube";
import { Icone, type NomeIcone } from "@/components/icone";
import { claro } from "./catalogo";
import { IconeKids } from "./icone-kids";

export type CategoriaKids = { slug: string; nome: string; icone: NomeIcone; cor: string; itens: (Midia & { seg: number | null })[] };

const dois = (n: number) => String(n).padStart(2, "0");
const tempo = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}:${dois(Math.floor((s % 3600) / 60))}:${dois(s % 60)}` : `${Math.floor(s / 60)}:${dois(s % 60)}`);

function CartaoVideo({ m, tocar, tocando }: { m: CategoriaKids["itens"][number]; tocar: () => void; tocando: boolean }) {
  return (
    <button onClick={tocar} className="group w-full text-left transition active:scale-95">
      <span className="relative block overflow-hidden rounded-3xl bg-white shadow-sm">
        {m.id && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={capaYoutube(m.id)} alt="" loading="lazy" decoding="async" className="aspect-video w-full object-cover transition group-hover:scale-105" />
        )}
        {m.seg ? <span className="absolute bottom-2 right-2 rounded-lg bg-black/75 px-1.5 text-xs font-bold text-white">{tempo(m.seg)}</span> : null}
        {tocando && (
          <span className="absolute inset-0 grid place-items-center bg-black/50 text-white">
            <Icone nome="som" className="h-10 w-10" />
          </span>
        )}
      </span>
      <span className="mt-2 line-clamp-2 font-bold leading-snug">{m.titulo}</span>
      {m.subtitulo && <span className="block text-xs text-zinc-700">{m.subtitulo}</span>}
    </button>
  );
}

/** Fileira de vídeos grandes da página inicial do Kids. */
export function FileiraVideos({ itens }: { itens: CategoriaKids["itens"] }) {
  const { tocarLista, atual } = usePlayer();
  return (
    <ul className="-mx-5 mt-3 flex snap-x gap-4 overflow-x-auto scroll-pl-5 px-5 pb-2 [scrollbar-width:none]">
      {itens.map((m, i) => (
        <li key={m.id} className="w-[70%] shrink-0 snap-start sm:w-72">
          <CartaoVideo m={m} tocar={() => tocarLista(itens, i)} tocando={atual?.id === m.id} />
        </li>
      ))}
    </ul>
  );
}

/**
 * TV de músicas no estilo YouTube Kids: categorias grandes e capas grandes.
 * Tocar abre o player do site, que segue para a próxima sozinho e pode ficar minimizado.
 */
export function TvKids({ categorias, inicial = "todas", todasNome = "Todas", vazio = "Ainda não tem músicas aqui." }: { categorias: CategoriaKids[]; inicial?: string; todasNome?: string; vazio?: string }) {
  const [cat, setCat] = useState(categorias.some((c) => c.slug === inicial) ? inicial : "todas");
  const { tocarLista, atual } = usePlayer();
  const todas = categorias.flatMap((c) => c.itens);
  const lista = cat === "todas" ? todas : (categorias.find((c) => c.slug === cat)?.itens ?? []);
  const abas = [{ slug: "todas", nome: todasNome, icone: "estrela" as NomeIcone, cor: "bg-amarelo text-zinc-900" }, ...categorias];

  return (
    <div>
      <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-3 pt-2 [scrollbar-width:none]" role="tablist" aria-label="Escolha o que assistir">
        {abas.map((c) => (
          <button
            key={c.slug}
            role="tab"
            aria-selected={cat === c.slug}
            ref={c.slug === inicial && inicial !== "todas" ? (el) => el?.scrollIntoView({ inline: "center", block: "nearest" }) : undefined}
            onClick={() => setCat(c.slug)}
            className={`flex shrink-0 flex-col items-center gap-1 rounded-3xl px-4 py-3 font-bold transition active:scale-95 ${claro(c.cor)} ${cat === c.slug ? "ring-4 ring-zinc-900" : ""}`}
          >
            <IconeKids nome={c.icone} lista={c.slug} className="h-14 w-14" />
            <span className="text-sm">{c.nome}</span>
          </button>
        ))}
      </div>

      {lista.length > 1 && (
        <button onClick={() => tocarLista(lista, 0)} className="mt-3 inline-flex min-h-14 items-center gap-2 rounded-full bg-zinc-900 px-6 text-lg font-bold text-white active:scale-95">
          <Icone nome="play" className="h-6 w-6" /> Tocar {todasNome.toLowerCase()}
        </button>
      )}

      <ul className="mt-4 grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 sm:grid-cols-3">
        {lista.map((m, i) => (
          <li key={`${i}-${m.id}`} className="[contain-intrinsic-size:auto_170px] [content-visibility:auto]">
            <CartaoVideo m={m} tocar={() => tocarLista(lista, i)} tocando={atual?.id === m.id} />
          </li>
        ))}
      </ul>
      {!lista.length && <p className="mt-6 rounded-3xl bg-white p-5 text-lg font-semibold">{vazio}</p>}
    </div>
  );
}
