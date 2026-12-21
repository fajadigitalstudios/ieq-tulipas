"use client";

import Link from "next/link";
import { useState } from "react";
import { BotaoTocar, capaYoutube } from "@/components/player";
import { Icone } from "@/components/icone";
import { campo } from "@/components/ui";
import type { Louvor } from "@/lib/louvores";

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Um louvor: a letra com cifra autorizada abre aqui dentro; as outras abrem a letra na página do Vagalume. */
export function CartaoLouvor({ l, numero, obs }: { l: Louvor; numero?: number; obs?: string | null }) {
  const classe = "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-texto px-4 text-sm font-bold text-fundo";
  return (
    <li className="rounded-3xl border border-linha p-3 sm:p-4">
      <div className="flex items-center gap-3">
        <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-suave">
          {l.youtube_id && (
            // eslint-disable-next-line @next/next/no-img-element -- miniatura pequena, direto do YouTube
            <img src={capaYoutube(l.youtube_id)} alt="" loading="lazy" className="h-full w-full object-cover" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight">
            {numero ? `${numero}. ` : ""}
            {l.titulo}
          </p>
          <p className="truncate text-sm text-apagado">{l.artista}</p>
        </div>
        {l.tom && <span className="shrink-0 rounded-full bg-amarelo px-3 py-1 text-sm font-bold text-zinc-900">Tom {l.tom}</span>}
      </div>
      {obs && <p className="mt-2 text-sm">{obs}</p>}
      <div className="mt-3 flex gap-2">
        {l.tem_cifra ? (
          <Link href={`/assistir/cifras/${l.slug}${l.tom ? `?tom=${encodeURIComponent(l.tom)}` : ""}`} className={classe}>
            <Icone nome="musica" className="h-4 w-4" /> Letra e cifra
          </Link>
        ) : (
          l.letra_url && (
            <a href={l.letra_url} target="_blank" rel="noopener noreferrer" aria-label={`Ler a letra de ${l.titulo} no Vagalume (abre em outra aba)`} className={classe}>
              <Icone nome="musica" className="h-4 w-4" /> Ler a letra
            </a>
          )
        )}
        {l.youtube_id && (
          <BotaoTocar midia={{ titulo: l.titulo, subtitulo: l.artista ?? undefined, provedor: "youtube", id: l.youtube_id }} rotulo={`Ouvir ${l.titulo}`} className="flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-texto px-5 text-sm font-bold">
            <Icone nome="play" className="h-4 w-4" /> Ouvir
          </BotaoTocar>
        )}
      </div>
    </li>
  );
}

export function ListaLouvores({ louvores }: { louvores: Louvor[] }) {
  const [busca, setBusca] = useState("");
  const q = semAcento(busca.trim());
  const lista = q ? louvores.filter((l) => semAcento(`${l.titulo} ${l.artista ?? ""}`).includes(q)) : louvores;
  return (
    <>
      <label className="block">
        <span className="sr-only">Buscar louvor</span>
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar louvor ou cantor" className={campo} />
      </label>
      {q && !lista.length && <p className="mt-5 text-apagado">Esse ainda não está na nossa lista.</p>}
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((l) => (
          <CartaoLouvor key={l.id} l={l} />
        ))}
      </ul>
      <p className="mt-6 text-sm text-apagado">
        Letras no{" "}
        <a href="https://www.vagalume.com.br/" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
          Vagalume
        </a>
        . Elas abrem em outra aba.
      </p>
    </>
  );
}
