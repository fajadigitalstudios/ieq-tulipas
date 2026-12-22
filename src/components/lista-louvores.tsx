"use client";

import Link from "next/link";
import { useState } from "react";
import { BotaoTocar, capaYoutube } from "@/components/player";
import { Icone } from "@/components/icone";
import { campo, Subtitulo } from "@/components/ui";
import { semAcento } from "@/lib/sem-acento";
import type { Louvor } from "@/lib/louvores";

/** Um louvor em linha: tocar no nome abre a letra aqui no site; o botão redondo toca o vídeo no player. */
export function LinhaLouvor({ l, numero, obs }: { l: Louvor; numero?: number; obs?: string | null }) {
  const temLetra = !!l.genius_id || l.tem_cifra;
  const corpo = (
    <>
      {numero && <span className="w-9 shrink-0 text-center font-titulo text-2xl tabular-nums text-apagado">{numero}</span>}
      <span className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl rounded-br-md bg-suave">
        {l.youtube_id && (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura pequena, direto do YouTube
          <img src={capaYoutube(l.youtube_id)} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold leading-tight">{l.titulo}</span>
        <span className="block truncate text-sm text-apagado">{[l.artista, l.tem_cifra && "letra e cifra"].filter(Boolean).join(" · ")}</span>
        {obs && <span className="block text-sm">{obs}</span>}
      </span>
      {l.tom && <span className="shrink-0 rounded-full bg-amarelo px-3 py-1 text-sm font-bold text-zinc-900">Tom {l.tom}</span>}
    </>
  );
  const classe = "flex min-h-[4.5rem] min-w-0 flex-1 items-center gap-3 rounded-2xl py-2 pr-1";
  return (
    <li className="flex items-center gap-2 border-b border-linha">
      {temLetra ? (
        <Link href={`/tocar/${l.slug}${l.tem_cifra && l.tom ? `?tom=${encodeURIComponent(l.tom)}` : ""}`} className={`${classe} transition hover:bg-suave`}>
          {corpo}
        </Link>
      ) : (
        <span className={classe}>{corpo}</span>
      )}
      {l.youtube_id && (
        <BotaoTocar midia={{ titulo: l.titulo, subtitulo: l.artista ?? undefined, provedor: "youtube", id: l.youtube_id, mini: true }} rotulo={`Ouvir ${l.titulo}`} className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-texto transition active:scale-90">
          <Icone nome="play" className="h-5 w-5" />
        </BotaoTocar>
      )}
    </li>
  );
}

const NO_RANKING = 100;

/** Os 100 primeiros são as mais tocadas, com número; o resto da igreja vem depois. */
export function ListaLouvores({ louvores }: { louvores: Louvor[] }) {
  const [busca, setBusca] = useState("");
  const q = semAcento(busca.trim());
  const lista = louvores.map((l, i) => ({ l, n: i + 1 })).filter(({ l }) => semAcento(`${l.titulo} ${l.artista ?? ""}`).includes(q));
  const mais = lista.filter(({ n }) => n > NO_RANKING);
  const grade = "mt-3 lg:grid lg:grid-cols-2 lg:gap-x-10";
  return (
    <>
      <label className="block">
        <span className="sr-only">Buscar louvor</span>
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar louvor ou cantor" className={campo} />
      </label>
      {!lista.length && <p className="mt-5 text-apagado">Esse ainda não está na nossa lista.</p>}
      <ul className={grade}>
        {lista.filter(({ n }) => n <= NO_RANKING).map(({ l, n }) => (
          <LinhaLouvor key={l.id} l={l} numero={n} />
        ))}
      </ul>
      {!!mais.length && (
        <>
          <Subtitulo className="mt-10">Mais louvores</Subtitulo>
          <ul className={grade}>
            {mais.map(({ l }) => (
              <LinhaLouvor key={l.id} l={l} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
