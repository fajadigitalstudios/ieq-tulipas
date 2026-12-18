"use client";

import { startTransition, useActionState } from "react";
import { criarPlaylistDoLink } from "@/lib/acoes/playlists";
import { CampoImagem } from "@/components/painel/campo-imagem";
import { botaoForm, campo } from "@/components/ui";

const LUGARES = [
  ["louvor", "Louvor", "Assistir, em Playlists"],
  ["kids-musicas", "Kids: músicas", "Área Kids"],
  ["kids-desenhos", "Kids: desenhos", "Área Kids"],
] as const;

/** Link e foto: o resto (nome e músicas) vem sozinho do YouTube ou do Spotify. */
export function SubirPlaylist() {
  const [res, acao, enviando] = useActionState(criarPlaylistDoLink, null);
  return (
    <form
      onSubmit={(e) => {
        // Envia sem limpar o formulário: se der erro, o link e a foto continuam aqui
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        startTransition(() => acao(dados));
      }}
      className="space-y-5 rounded-3xl border border-linha p-5 sm:p-6"
    >
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Link da playlist</span>
        <input name="link" required inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="Cole aqui o link do YouTube ou do Spotify" className={campo} />
        <span className="mt-1 block text-xs text-apagado">No YouTube ou no Spotify, abra a playlist, toque em Compartilhar e em Copiar link.</span>
      </label>
      <CampoImagem nome="capa_url" rotulo="Foto da playlist" valor="" tamanho="quadrada, 1000 × 1000 px" ajuda="Se não escolher, usamos a imagem que já vem com a playlist." />
      <fieldset>
        <legend className="mb-1 text-sm font-semibold">Onde aparece</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {LUGARES.map(([v, nome, onde], i) => (
            <label key={v} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 border-linha px-4 py-2 has-checked:border-texto has-checked:bg-amarelo-claro">
              <input type="radio" name="lugar" value={v} defaultChecked={i === 0} className="h-4 w-4 accent-black" />
              <span>
                <span className="block font-semibold leading-tight">{nome}</span>
                <span className="block text-xs text-apagado">{onde}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Nome (opcional)</span>
        <input name="titulo" maxLength={100} placeholder="Se deixar vazio, usamos o nome que está no link" className={campo} />
      </label>
      {res?.erro && (
        <p role="alert" className="rounded-xl bg-vermelho-claro p-3 text-sm font-semibold">
          {res.erro}
        </p>
      )}
      <button disabled={enviando} className={`${botaoForm} w-full`}>
        {enviando ? "Buscando as músicas…" : "Publicar playlist"}
      </button>
    </form>
  );
}
