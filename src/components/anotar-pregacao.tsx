"use client";

import { useEffect, useState } from "react";
import { botaoForm, campo } from "@/components/ui";
import { salvarDocumento } from "@/lib/acoes/estudo";

const CHAVE = "anotacao-do-culto";
const VAZIO = { titulo: "", passagem: "", texto: "" };

/** Anotação feita durante o culto. O que se escreve fica guardado no aparelho até salvar, caso a internet caia ou a tela feche. */
export function AnotarPregacao({ titulo }: { titulo: string }) {
  const [nota, setNota] = useState({ ...VAZIO, titulo });
  useEffect(() => {
    try {
      const guardada = JSON.parse(localStorage.getItem(CHAVE) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- o rascunho só existe no aparelho
      if (guardada) setNota({ ...VAZIO, ...guardada });
    } catch {}
  }, []);
  const mudar = (x: Partial<typeof VAZIO>) => {
    const nova = { ...nota, ...x };
    setNota(nova);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(nova));
    } catch {}
  };
  return (
    <form action={salvarDocumento} className="space-y-4">
      <input type="hidden" name="tipo" value="esboco" />
      <input type="hidden" name="modelo" value="livre" />
      <label className="block font-semibold">
        Título
        <input name="titulo" value={nota.titulo} maxLength={160} onChange={(e) => mudar({ titulo: e.target.value })} className={`${campo} mt-1 font-normal`} />
      </label>
      <label className="block font-semibold">
        Texto da Bíblia
        <input name="passagem" value={nota.passagem} maxLength={200} onChange={(e) => mudar({ passagem: e.target.value })} placeholder="Ex.: João 3:16" className={`${campo} mt-1 font-normal`} />
      </label>
      <label className="block font-semibold">
        Minhas anotações
        <textarea name="texto" value={nota.texto} required rows={12} maxLength={20000} onChange={(e) => mudar({ texto: e.target.value })} className={`${campo} mt-1 font-normal`} />
      </label>
      <button className={`${botaoForm} w-full`}>Salvar no meu perfil</button>
      <p className="text-sm text-apagado">Só você vê. Enquanto não salvar, o texto fica guardado neste aparelho.</p>
    </form>
  );
}

/** Depois de salvar, o rascunho sai do aparelho. */
export function LimparAnotacao() {
  useEffect(() => {
    try {
      localStorage.removeItem(CHAVE);
    } catch {}
  }, []);
  return null;
}
