"use client";

import { useEffect, useState } from "react";
import { Icone, type NomeIcone } from "@/components/icone";
import Link from "@/components/link";
import { Selo } from "@/components/ui";
import { levarCalados } from "@/lib/avisos-aparelho";
import { ASSUNTOS, ehNova, mudarSino, useSino, type Novidade } from "@/lib/sino";

/** Sempre no topo. O número soma recados, novidades dos assuntos escolhidos e versão nova do aplicativo. */
export function Sininho({ recados }: { recados: number }) {
  const sino = useSino();
  const [novidades, setNovidades] = useState<Novidade[]>([]);
  useEffect(() => {
    fetch("/novidades").then((r) => r.json()).then(setNovidades).catch(() => {});
  }, []);
  const n = recados + (sino ? novidades.filter((x) => !sino.calados.includes(x.tipo) && ehNova(x, sino.vistoEm)).length + (sino.versaoNova ? 1 : 0) : 0);
  return (
    <Link href="/avisos" aria-label={n ? `Avisos e novidades: ${n} ${n === 1 ? "novo" : "novos"}` : "Avisos e novidades"} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-linha">
      <Icone nome="sino" className="h-5 w-5" />
      {n > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-vermelho px-1 text-[11px] font-bold text-white">{n > 9 ? "9+" : n}</span>}
    </Link>
  );
}

const ICONES: Record<string, NomeIcone> = { site: "festa", evento: "calendario", culto: "play", blog: "lista", devocional: "biblia" };
const dia = (iso: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "numeric", month: "long" }).format(new Date(iso));

export function NovidadesDoSino({ novidades }: { novidades: Novidade[] }) {
  const sino = useSino();
  // O que era novo ao abrir continua marcado enquanto a pessoa lê
  const [vistoAntes, setVistoAntes] = useState<number | null>(null);
  const [recado, setRecado] = useState("");
  const pronto = !!sino;
  useEffect(() => {
    if (!pronto) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a última visita só existe no aparelho
    setVistoAntes((v) => v ?? sino.vistoEm);
    mudarSino({ vistoEm: Date.now() });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir a página
  }, [pronto]);

  const calados = sino?.calados ?? [];
  const lista = novidades.filter((n) => !calados.includes(n.tipo));
  const mudar = async (tipo: string, ligado: boolean) => {
    const novos = ligado ? calados.filter((c) => c !== tipo) : [...calados, tipo];
    mudarSino({ calados: novos });
    try {
      await levarCalados(novos);
      setRecado("Guardado neste aparelho.");
    } catch {
      mudarSino({ calados });
      setRecado("Não consegui guardar. Confira a internet e tente de novo.");
    }
  };

  return (
    <>
      {sino?.versaoNova && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl rounded-br-lg bg-amarelo p-5 text-zinc-900">
          <p className="font-bold">Tem versão nova do aplicativo.</p>
          <button type="button" onClick={() => window.location.reload()} className="min-h-12 rounded-full bg-zinc-900 px-5 font-bold text-white">Atualizar agora</button>
        </div>
      )}
      <h2 className="mt-8 font-titulo text-3xl leading-none tracking-wide">Novidades</h2>
      {lista.length ? (
        <ul className="mt-4 divide-y divide-linha border-y border-linha">
          {lista.map((n) => (
            <li key={n.id}>
              <Link href={n.link} className="flex gap-3 py-4 hover:bg-suave">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-suave"><Icone nome={ICONES[n.tipo] ?? "sino"} className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold leading-snug">{n.titulo} {vistoAntes !== null && ehNova(n, vistoAntes) && <Selo cor="vermelho">novo</Selo>}</span>
                  <span className="block break-words text-sm text-apagado">{n.texto}</span>
                  <span className="block text-sm text-apagado">{dia(n.criado_em)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl bg-suave p-4">Nenhuma novidade nos assuntos que você escolheu.</p>
      )}
      <details className="mt-4 rounded-3xl rounded-br-lg bg-suave p-5">
        <summary className="min-h-11 cursor-pointer content-center font-bold">Escolher o que eu quero receber</summary>
        <fieldset className="mt-2">
          <legend className="sr-only">Assuntos do sininho</legend>
          {Object.entries(ASSUNTOS).map(([tipo, [titulo, texto]]) => (
            <label key={tipo} className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
              <input type="checkbox" checked={!calados.includes(tipo)} onChange={(e) => mudar(tipo, e.target.checked)} className="h-6 w-6 shrink-0" />
              <span><span className="block font-semibold">{titulo}</span><span className="block text-sm text-apagado">{texto}</span></span>
            </label>
          ))}
        </fieldset>
        <p className="text-sm">Vale para o sininho e para os avisos na tela deste aparelho.</p>
        <p role="status" className="font-semibold">{recado}</p>
      </details>
    </>
  );
}
