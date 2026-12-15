"use client";

import { useFormStatus } from "react-dom";

function Botao({ nome }: { nome: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      onClick={(ev) => {
        if (!window.confirm(`Apagar ${nome}? Isso não pode ser desfeito.`)) ev.preventDefault();
      }}
      className="inline-flex min-h-12 items-center rounded-full border border-red-300 px-6 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {pending ? "Apagando..." : "Apagar"}
    </button>
  );
}

/** Botão de apagar com confirmação “Tem certeza?”. */
export function BotaoApagar({ acao, entidade, id, voltar, nome }: { acao: (f: FormData) => Promise<void>; entidade: string; id: string; voltar: string; nome: string }) {
  return (
    <form action={acao}>
      <input type="hidden" name="__entidade" value={entidade} />
      <input type="hidden" name="__id" value={id} />
      <input type="hidden" name="__voltar" value={voltar} />
      <Botao nome={nome} />
    </form>
  );
}
