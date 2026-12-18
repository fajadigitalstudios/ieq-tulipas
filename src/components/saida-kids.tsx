"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icone } from "@/components/icone";

/** Para sair da Área Kids, um adulto responde uma conta de mais (fácil para adulto, difícil para criança de 3 a 7 anos). */
export function SaidaKids({ destino = "/", rotulo = "Sair (adulto)", cadeado = false }: { destino?: string; rotulo?: string; cadeado?: boolean }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [conta, setConta] = useState<[number, number]>([14, 23]);
  const [resposta, setResposta] = useState("");
  const [erro, setErro] = useState(false);

  function abrir() {
    setConta([11 + Math.floor(Math.random() * 19), 11 + Math.floor(Math.random() * 19)]);
    setResposta("");
    setErro(false);
    setAberto(true);
  }

  function conferir(e: React.FormEvent) {
    e.preventDefault();
    if (Number(resposta) === conta[0] + conta[1]) router.push(destino);
    else setErro(true);
  }

  return (
    <>
      <button onClick={abrir} aria-label={rotulo} className={cadeado ? "grid h-14 w-9 shrink-0 place-items-center rounded-2xl text-white/80 sm:w-14" : "min-h-12 rounded-full bg-white/20 px-5 py-2 text-sm font-semibold text-white"}>
        {cadeado ? <Icone nome="cadeado" className="h-5 w-5" /> : rotulo}
      </button>
      {aberto && (
        <div role="dialog" aria-modal="true" aria-labelledby="titulo-saida" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 text-left">
          <form onSubmit={conferir} className="w-full max-w-sm rounded-3xl bg-fundo p-6 text-texto">
            <h2 id="titulo-saida" className="font-titulo text-3xl tracking-wide">Só para adultos</h2>
            <label className="mt-2 block">
              Quanto é {conta[0]} + {conta[1]}?
              <input inputMode="numeric" autoFocus value={resposta} onChange={(e) => setResposta(e.target.value)} className="mt-2 w-full rounded-xl border border-linha px-4 py-3 text-lg" />
            </label>
            {erro && <p role="alert" className="mt-2 text-sm text-red-700">Resposta errada.</p>}
            <div className="mt-4 flex gap-2">
              <button className="flex-1 rounded-full bg-texto py-3 font-semibold text-fundo">{destino === "/" ? "Sair" : "Entrar"}</button>
              <button type="button" onClick={() => setAberto(false)} className="flex-1 rounded-full border border-linha py-3 font-semibold">
                Voltar
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
