"use client";

import { useActionState } from "react";
import { adicionarLinks, type ResultadoLinks } from "@/lib/acoes/playlists";
import { botaoForm } from "@/components/ui";

/** Caixa para colar links do YouTube (um por linha). O nome e o canal vêm sozinhos. */
export function AdicionarLinks({ playlistId }: { playlistId: string }) {
  const [res, acao, enviando] = useActionState<ResultadoLinks, FormData>(adicionarLinks, null);
  return (
    <form action={acao} className="rounded-2xl border-2 border-dashed border-linha p-4">
      <input type="hidden" name="playlist_id" value={playlistId} />
      <label htmlFor="links" className="font-semibold">
        Adicionar vídeos
      </label>
      <p className="text-sm text-apagado">Cole um ou vários links do YouTube, um por linha. O nome e o canal entram sozinhos.</p>
      <textarea id="links" name="links" rows={4} placeholder={"https://www.youtube.com/watch?v=...\nhttps://youtu.be/..."} className="mt-2 w-full rounded-xl border border-linha bg-fundo p-3 text-sm" />
      <button disabled={enviando} className={`${botaoForm} mt-2`}>
        {enviando ? "Buscando os vídeos…" : "Adicionar à playlist"}
      </button>
      {res && (
        <div className="mt-3 text-sm" aria-live="polite">
          {res.ok > 0 && <p className="font-semibold text-texto">{res.ok === 1 ? "1 vídeo entrou" : `${res.ok} vídeos entraram`} no fim da lista.</p>}
          {res.erros.map((e) => (
            <p key={e} className="text-vermelho">
              {e}
            </p>
          ))}
        </div>
      )}
    </form>
  );
}
