"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { adicionarConteudo, type ResultadoConteudo } from "@/lib/acoes/grupo-midias";
import { reduzirImagem } from "@/lib/reduzir-imagem";
import { Icone, type NomeIcone } from "@/components/icone";
import { botaoForm, campo } from "@/components/ui";
import type { TipoConteudo } from "@/lib/grupos";

const ABAS: [TipoConteudo, string, NomeIcone][] = [
  ["foto", "Fotos", "camera"],
  ["youtube", "Vídeos do YouTube", "youtube"],
  ["instagram", "Posts do Instagram", "instagram"],
  ["material", "Materiais para baixar", "baixar"],
  ["devocional", "Devocional", "livro"],
];

/** Formulário do líder: escolhe o tipo e manda fotos, links, arquivos ou um devocional. */
export function ConteudoGrupo({ grupoId }: { grupoId: string }) {
  const router = useRouter();
  const [tipo, setTipo] = useState<TipoConteudo>("foto");
  const [enviando, setEnviando] = useState(false);
  const [res, setRes] = useState<ResultadoConteudo>(null);

  const enviar = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    setEnviando(true);
    setRes(null);
    try {
      if (tipo === "foto") {
        const fotos = fd.getAll("arquivos").filter((f): f is File => f instanceof File && f.size > 0);
        fd.delete("arquivos");
        for (const f of fotos) fd.append("arquivos", (await reduzirImagem(f)).arquivo);
      }
      const r = await adicionarConteudo(null, fd);
      setRes(r);
      if (r?.ok) {
        form.reset();
        router.refresh();
      }
    } catch {
      setRes({ ok: 0, erros: ["Não foi possível enviar. Tente de novo."] });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="rounded-3xl border border-linha p-4 sm:p-6">
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="tablist">
        {ABAS.map(([t, r, i]) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tipo === t}
            onClick={() => {
              setTipo(t);
              setRes(null);
            }}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-semibold ${tipo === t ? "border-texto bg-texto text-fundo" : "border-linha"}`}
          >
            <Icone nome={i} className="h-4 w-4" /> {r}
          </button>
        ))}
      </div>

      <form onSubmit={enviar} className="space-y-3" key={tipo}>
        <input type="hidden" name="grupo_id" value={grupoId} />
        <input type="hidden" name="tipo" value={tipo} />

        {tipo === "foto" && (
          <>
            <label className="block text-sm font-semibold">
              Escolha as fotos (até 12 de cada vez)
              <input type="file" name="arquivos" accept="image/*" multiple required className={`${campo} mt-1`} />
            </label>
            <p className="text-xs text-apagado">Tamanho ideal: 1600 px no lado maior (deitada ou em pé). As fotos são diminuídas no seu aparelho antes de enviar, para o site ficar rápido.</p>
          </>
        )}

        {(tipo === "youtube" || tipo === "instagram") && (
          <label className="block text-sm font-semibold">
            {tipo === "youtube" ? "Cole os links dos vídeos (um por linha)" : "Cole os links dos posts ou reels (um por linha)"}
            <textarea
              name="links"
              rows={4}
              required
              className={`${campo} mt-1`}
              placeholder={tipo === "youtube" ? "https://www.youtube.com/watch?v=..." : "https://www.instagram.com/p/..."}
            />
          </label>
        )}

        {tipo === "material" && (
          <>
            <label className="block text-sm font-semibold">
              Nome do material
              <input name="titulo" maxLength={200} className={`${campo} mt-1`} placeholder="Ex.: Arte do congresso, Apostila do mês" />
            </label>
            <label className="block text-sm font-semibold">
              Arquivo (PDF ou imagem, até 10 MB)
              <input type="file" name="arquivos" accept="application/pdf,image/jpeg,image/png,image/webp" multiple className={`${campo} mt-1`} />
            </label>
            <label className="block text-sm font-semibold">
              Ou um link (Google Drive, Canva…)
              <input name="link" type="url" className={`${campo} mt-1`} placeholder="https://" />
            </label>
          </>
        )}

        {tipo === "devocional" && (
          <>
            <label className="block text-sm font-semibold">
              Título
              <input name="titulo" required maxLength={200} className={`${campo} mt-1`} />
            </label>
            <label className="block text-sm font-semibold">
              Texto
              <textarea name="texto" rows={8} required maxLength={8000} className={`${campo} mt-1`} />
            </label>
          </>
        )}

        <button disabled={enviando} className={`${botaoForm} w-full sm:w-auto`}>
          {enviando ? "Enviando…" : "Adicionar"}
        </button>
        {res && (
          <div className="text-sm" aria-live="polite">
            {res.ok > 0 && <p className="font-semibold text-azul">✓ {res.ok} {res.pendente ? "enviado(s) para o líder aprovar. Aparece na página depois da aprovação." : "adicionado(s)."}</p>}
            {res.erros.map((e) => (
              <p key={e} className="text-vermelho">
                {e}
              </p>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
