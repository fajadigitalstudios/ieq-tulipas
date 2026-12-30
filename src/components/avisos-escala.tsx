"use client";

import Link from "@/components/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Icone } from "@/components/icone";
import { marcarEscalaVista } from "@/lib/acoes/escalas";
import { avisosLigados, ligarAvisos, noIphone, registrarAparelho, temAviso } from "@/lib/avisos-aparelho";

/** Quem ligou os avisos antes de entrar na conta: junta este celular à conta, uma vez, para a escala dela chegar aqui. */
export function LigarAoCelular({ conta }: { conta: string }) {
  useEffect(() => {
    try {
      if (!avisosLigados() || localStorage.getItem("avisos-conta") === conta) return;
      registrarAparelho().then(() => localStorage.setItem("avisos-conta", conta)).catch(() => {});
    } catch {}
  }, [conta]);
  return null;
}

export function EscalaVista({ id }: { id: string }) {
  useEffect(() => {
    void marcarEscalaVista(id).catch(() => {});
  }, [id]);
  return null;
}

const nada = () => () => {};
/** Só aparece para quem ainda não recebe avisos neste aparelho. */
export function ReceberNoCelular() {
  const falta = useSyncExternalStore(nada, () => !avisosLigados() && (temAviso() || noIphone()), () => false);
  const [recado, setRecado] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [pronto, setPronto] = useState(false);
  if (!falta && !pronto) return null;
  const caixa = "flex min-h-12 w-full items-center justify-center rounded-full bg-zinc-900 px-5 font-bold text-white disabled:opacity-60";
  return (
    <div className="mt-6 rounded-3xl rounded-br-lg bg-amarelo p-5 text-zinc-900 [--icone-corte:var(--amarelo)]">
      <p className="flex items-center gap-3 font-bold">
        <Icone nome="sino" className="h-6 w-6 shrink-0" /> {pronto ? "Avisos ligados neste celular" : "Receba o alerta no celular quando for escalado(a)"}
      </p>
      {!pronto && (
        <div className="mt-3">
          {temAviso() ? (
            <button
              type="button"
              disabled={ocupado}
              onClick={async () => {
                setOcupado(true);
                const erro = await ligarAvisos();
                setOcupado(false);
                setRecado(erro ?? "");
                setPronto(!erro);
              }}
              className={caixa}
            >
              {ocupado ? "Ligando..." : "Ligar avisos"}
            </button>
          ) : (
            <Link href="/lembretes" className={caixa}>
              Ver como ligar no iPhone
            </Link>
          )}
        </div>
      )}
      <p role="status" className="text-sm font-semibold [&:not(:empty)]:mt-3">{recado}</p>
    </div>
  );
}
