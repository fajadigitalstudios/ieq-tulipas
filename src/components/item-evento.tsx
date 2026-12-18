import Image from "next/image";
import Link from "next/link";
import { Selo } from "@/components/ui";
import { tipoEvento } from "@/lib/eventos";
import { Icone } from "@/components/icone";
import { estadoEvento, hora, partesData, rotuloEstado } from "@/lib/tempo";

type EventoLista = { slug: string; titulo: string; tipo: string; inicio: string; fim: string | null; local: string | null; vagas: number | null; gravacao_url?: string | null; arte_url?: string | null };

/** Linha de evento com o "calendarinho" (dia e mês) à esquerda. */
export function ItemEvento({ e, comData = true }: { e: EventoLista; comData?: boolean }) {
  const t = tipoEvento(e.tipo);
  const est = estadoEvento(e);
  const d = partesData(e.inicio);
  return (
    <Link href={`/agenda/${e.slug}`} className="flex items-center gap-3 rounded-2xl border border-linha bg-fundo p-3 transition hover:border-texto sm:gap-4 sm:p-4">
      {comData ? (
        <span className="flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-xl border border-linha text-center">
          <span className="w-full bg-texto py-0.5 text-[10px] font-bold uppercase tracking-wider text-fundo">{d.mes}</span>
          <span className="font-titulo text-3xl leading-tight">{d.dia}</span>
          <span className="-mt-1 pb-1 text-[10px] font-semibold uppercase text-apagado">{d.semana}</span>
        </span>
      ) : (
        <span className="w-14 shrink-0 text-center font-titulo text-2xl">{hora(e.inicio)}</span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${t.cor}`}>
            <Icone nome={t.icone} className="h-3 w-3" /> {t.rotulo}
          </span>
          {est === "ao_vivo" && <Selo cor="vermelho">● {rotuloEstado[est]}</Selo>}
        </span>
        <span className="mt-1 block font-bold leading-snug">{e.titulo}</span>
        <span className="block text-sm text-apagado">
          {comData && `${hora(e.inicio)}`}
          {e.local && `${comData ? " · " : ""}${e.local}`}
          {e.vagas != null && ` · ${e.vagas} vagas`}
        </span>
      </span>
      {e.arte_url && (
        <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-suave">
          <Image src={e.arte_url} alt="" fill sizes="64px" className="object-cover" />
        </span>
      )}
      <span className="text-apagado" aria-hidden>
        ›
      </span>
    </Link>
  );
}
