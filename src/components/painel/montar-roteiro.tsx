"use client";

import { useActionState, useState } from "react";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { botaoForm, campo } from "@/components/ui";
import { salvarRoteiro } from "@/lib/acoes/roteiro";
import { LIMITE_ROTEIRO, type ItemRoteiro } from "@/lib/roteiro";

export function MontarRoteiro({ evento, versao, inicial }: { evento: string; versao: string; inicial: ItemRoteiro[] }) {
  const [itens, setItens] = useState(() => inicial.map((x, chave) => ({ ...x, chave })));
  const [proxima, setProxima] = useState(inicial.length);
  const [erro, enviar, salvando] = useActionState(salvarRoteiro, "");
  const mudar = (i: number, x: Partial<ItemRoteiro>) => setItens((l) => l.map((y, n) => (n === i ? { ...y, ...x } : y)));
  const trocar = (i: number, j: number) =>
    setItens((l) => {
      const novo = [...l];
      [novo[i], novo[j]] = [novo[j], novo[i]];
      return novo;
    });
  const redondo = "flex h-11 w-11 items-center justify-center rounded-full bg-fundo disabled:opacity-30";
  return (
    <form action={enviar} className="mt-6">
      <input type="hidden" name="evento" value={evento} />
      <input type="hidden" name="versao" value={versao} />
      <input type="hidden" name="itens" value={JSON.stringify(itens.map(({ oque, quem, obs }) => ({ oque, quem, obs })))} />
      <ol className="space-y-3">
        {itens.map((x, i) => (
          <li key={x.chave} className="rounded-3xl rounded-br-lg bg-suave p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-titulo text-3xl leading-none">{i + 1}</span>
              <span className="flex gap-1">
                <button type="button" disabled={!i} onClick={() => trocar(i, i - 1)} aria-label={`Subir ${x.oque || "esta parte"}`} className={redondo}><Icone nome="seta" className="h-5 w-5 -rotate-90" /></button>
                <button type="button" disabled={i === itens.length - 1} onClick={() => trocar(i, i + 1)} aria-label={`Descer ${x.oque || "esta parte"}`} className={redondo}><Icone nome="seta" className="h-5 w-5 rotate-90" /></button>
                <button type="button" onClick={() => setItens((l) => l.filter((_, n) => n !== i))} aria-label={`Tirar ${x.oque || "esta parte"}`} className={redondo}><Icone nome="fechar" className="h-5 w-5" /></button>
              </span>
            </div>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="font-semibold">
                Parte do culto
                <input value={x.oque} maxLength={80} onChange={(e) => mudar(i, { oque: e.target.value })} autoComplete="off" className={`${campo} mt-1 font-normal`} />
              </label>
              <label className="font-semibold">
                Quem faz
                <input value={x.quem} maxLength={120} onChange={(e) => mudar(i, { quem: e.target.value })} autoComplete="off" className={`${campo} mt-1 font-normal`} />
              </label>
              <label className="font-semibold sm:col-span-2">
                Recado para a mídia e o som
                <input value={x.obs} maxLength={300} onChange={(e) => mudar(i, { obs: e.target.value })} autoComplete="off" className={`${campo} mt-1 font-normal`} />
              </label>
            </div>
          </li>
        ))}
      </ol>
      {itens.length < LIMITE_ROTEIRO && (
        <button
          type="button"
          onClick={() => {
            setItens((l) => [...l, { oque: "", quem: "", obs: "", chave: proxima }]);
            setProxima(proxima + 1);
          }}
          className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-texto px-5 font-bold"
        >
          <Icone nome="mais" className="h-5 w-5" /> Mais uma parte
        </button>
      )}
      {erro && <div className="mt-4"><Aviso tipo="erro">{erro}</Aviso></div>}
      <button disabled={salvando} className={`${botaoForm} mt-4 w-full`}>{salvando ? "Salvando…" : "Salvar roteiro"}</button>
    </form>
  );
}
