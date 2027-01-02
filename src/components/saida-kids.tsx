"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icone } from "@/components/icone";

const sortearConta = (): [number, number] => [5 + Math.floor(Math.random() * 5), 2 + Math.floor(Math.random() * 4)];
export const abrirJanela = (d: HTMLDialogElement | null) => {
  if (d && !d.open) d.showModal();
};
export const janelaKids = "m-auto w-[calc(100%-1.5rem)] max-w-sm rounded-3xl bg-white p-6 text-left text-zinc-900 backdrop:bg-black/50";

/** Um adulto responde uma conta de um número só (de 5 + 2 a 9 + 5) antes de sair ou mexer nas crianças. */
export function ContaAdulto({ botao, onCerto, onFechar }: { botao: string; onCerto: () => void; onFechar: () => void }) {
  const [conta, setConta] = useState(sortearConta);
  const [resposta, setResposta] = useState("");
  const [erro, setErro] = useState(false);

  function conferir(e: React.FormEvent) {
    e.preventDefault();
    if (Number(resposta) === conta[0] + conta[1]) return onCerto();
    setErro(true);
    setResposta("");
    setConta(sortearConta());
  }

  return (
    <dialog ref={abrirJanela} onClose={onFechar} aria-labelledby="titulo-conta" className={janelaKids}>
      <form onSubmit={conferir}>
        <h2 id="titulo-conta" className="font-titulo text-3xl tracking-wide">Só para adultos</h2>
        <label className="mt-2 block text-xl font-bold">
          Quanto é {conta[0]} + {conta[1]}?
          <input inputMode="numeric" autoComplete="off" autoFocus required value={resposta} onChange={(e) => setResposta(e.target.value)} className="mt-2 w-full rounded-2xl border-2 border-zinc-400 bg-white px-4 py-3 text-2xl" />
        </label>
        {erro && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">Não foi essa. Tente esta outra conta.</p>}
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onFechar} className="min-h-12 flex-1 rounded-full border-2 border-zinc-300 font-bold">Voltar</button>
          <button className="min-h-12 flex-1 rounded-full bg-zinc-900 font-bold text-white">{botao}</button>
        </div>
      </form>
    </dialog>
  );
}

export function SaidaKids({ destino = "/", rotulo = "Sair (adulto)", cadeado = false }: { destino?: string; rotulo?: string; cadeado?: boolean }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button onClick={() => setAberto(true)} aria-label={rotulo} className={cadeado ? "grid h-14 w-9 shrink-0 place-items-center rounded-2xl text-zinc-600 sm:w-14" : "min-h-12 rounded-full border-2 border-zinc-300 bg-white px-5 py-2 text-sm font-semibold text-zinc-900"}>
        {cadeado ? <Icone nome="cadeado" className="h-5 w-5" /> : rotulo}
      </button>
      {aberto && <ContaAdulto botao={destino === "/" ? "Sair" : "Entrar"} onCerto={() => router.push(destino)} onFechar={() => setAberto(false)} />}
    </>
  );
}
