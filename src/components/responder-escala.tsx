"use client";

import { useActionState } from "react";
import { responderEscala } from "@/lib/acoes/escalas";

/** Resposta de quem foi escalado, em um toque. Dá para mudar até o dia. */
export function ResponderEscala({ id, vai }: { id: string; vai: boolean | null }) {
  const [erro, enviar, enviando] = useActionState(responderEscala.bind(null, id), null);
  const botao = (valor: boolean, rotulo: string) => (
    <button name="vai" value={valor ? "1" : "0"} disabled={enviando} aria-pressed={vai === valor} className={`min-h-14 rounded-full border-2 border-zinc-900 px-2 text-lg font-bold disabled:opacity-60 ${vai === valor ? "bg-zinc-900 text-white" : "text-zinc-900"}`}>
      {rotulo}
    </button>
  );
  return (
    <form action={enviar} className="rounded-3xl rounded-br-lg bg-amarelo p-5 text-zinc-900">
      <p className="text-lg font-bold">{vai === null ? "Você vai?" : "Sua resposta"}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {botao(true, "Vou")}
        {botao(false, "Não posso")}
      </div>
      <p role="status" className="font-semibold [&:not(:empty)]:mt-3">
        {erro ?? (enviando ? "Guardando…" : vai === null ? "" : vai ? "Presença confirmada. Se algo mudar, toque em Não posso." : "A liderança do grupo recebeu o seu aviso e vai procurar outra pessoa.")}
      </p>
    </form>
  );
}
