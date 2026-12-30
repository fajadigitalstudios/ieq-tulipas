"use client";

import { useState } from "react";
import { Icone, type NomeIcone } from "@/components/icone";
import { campo } from "@/components/ui";
import { LIMITE_MATERIAIS, type Material } from "@/lib/escalas";
import { criarClienteNavegador } from "@/lib/supabase/client";

const TIPOS: Record<Material["tipo"], { nome: string; icone: NomeIcone; titulo: string; detalhe: string }> = {
  musica: { nome: "Música", icone: "musica", titulo: "Nome da música", detalhe: "Tom ou observação" },
  link: { nome: "Link", icone: "link", titulo: "O que é", detalhe: "Observação" },
  arquivo: { nome: "Arquivo", icone: "documento", titulo: "Nome do arquivo", detalhe: "Observação" },
};
/** A mesma lista que o banco aceita. */
const ACEITA = ".pdf,.jpg,.jpeg,.png,.webp,.mp3,.m4a,.aac,.ogg,.wav,.doc,.docx,.ppt,.pptx";
const botao = "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-texto px-3 font-bold";

/** Músicas, links e arquivos que a equipe precisa ver antes. O arquivo sobe direto para a pasta fechada do grupo. */
export function MateriaisEscala({ grupo, itens, mudar, subindo, setSubindo }: { grupo: string; itens: Material[]; mudar: (m: Material[]) => void; subindo: boolean; setSubindo: (s: boolean) => void }) {
  const [erro, setErro] = useState("");
  const trocar = (i: number, m: Partial<Material>) => mudar(itens.map((x, k) => (k === i ? { ...x, ...m } : x)));

  const enviar = async (a: File | undefined) => {
    if (!a) return;
    setErro("");
    const ext = a.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ACEITA.split(",").includes(`.${ext}`)) return setErro("Este tipo de arquivo não dá. Use PDF, foto, áudio, Word ou PowerPoint.");
    if (a.size > 10 * 1024 * 1024) return setErro("O arquivo passa de 10 MB. Coloque no Google Drive e mande o link.");
    setSubindo(true);
    const arquivo = `${grupo}/escalas/${crypto.randomUUID()}.${ext}`;
    const r = await criarClienteNavegador().storage.from("grupos").upload(arquivo, a, { contentType: a.type || undefined }).catch(() => null);
    setSubindo(false);
    if (!r || r.error) return setErro("Não consegui enviar o arquivo. Confira a internet e tente de novo.");
    mudar([...itens, { tipo: "arquivo", titulo: a.name.replace(/\.[^.]+$/, "").slice(0, 120), arquivo }]);
  };

  return (
    <section aria-labelledby="materiais" className="mt-8">
      <h2 id="materiais" className="font-titulo text-3xl leading-none tracking-wide">Músicas, links e arquivos</h2>
      <p className="mt-1 text-apagado">A equipe vê tudo isto junto com a escala.</p>
      <ul className="mt-3 space-y-2">
        {itens.map((m, i) => {
          const t = TIPOS[m.tipo];
          return (
            <li key={m.arquivo ?? i} className="rounded-3xl rounded-br-lg bg-suave p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-bold">
                  <Icone nome={t.icone} className="h-5 w-5" /> {t.nome}
                </p>
                <button type="button" onClick={() => mudar(itens.filter((_, k) => k !== i))} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4">
                  Tirar<span className="sr-only"> {m.titulo || t.nome}</span>
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  {t.titulo}
                  <input maxLength={120} value={m.titulo} onChange={(e) => trocar(i, { titulo: e.target.value })} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className={`${campo} mt-1`} />
                </label>
                <label className="text-sm font-semibold">
                  {t.detalhe}
                  <input maxLength={200} value={m.detalhe ?? ""} onChange={(e) => trocar(i, { detalhe: e.target.value })} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className={`${campo} mt-1`} />
                </label>
                {m.tipo !== "arquivo" && (
                  <label className="text-sm font-semibold sm:col-span-2">
                    {m.tipo === "musica" ? "Link para ouvir (se quiser)" : "Endereço do link"}
                    <input inputMode="url" autoCapitalize="none" maxLength={990} placeholder="Cole aqui" value={m.url ?? ""} onChange={(e) => trocar(i, { url: e.target.value })} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className={`${campo} mt-1`} />
                  </label>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {itens.length < LIMITE_MATERIAIS && (
        <div className="mt-3 flex flex-wrap gap-2">
          {(["musica", "link"] as const).map((tipo) => (
            <button key={tipo} type="button" onClick={() => mudar([...itens, { tipo, titulo: "" }])} className={botao}>
              <Icone nome={TIPOS[tipo].icone} className="h-5 w-5" /> {TIPOS[tipo].nome}
            </button>
          ))}
          <label className={`${botao} cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 ${subindo ? "opacity-60" : ""}`}>
            <Icone nome="documento" className="h-5 w-5" /> {subindo ? "Enviando…" : "Arquivo"}
            <input type="file" accept={ACEITA} disabled={subindo} onChange={(e) => { void enviar(e.target.files?.[0]); e.target.value = ""; }} className="sr-only" />
          </label>
        </div>
      )}
      <p role="alert" className="text-sm font-semibold text-vermelho [&:not(:empty)]:mt-2">{erro}</p>
    </section>
  );
}
