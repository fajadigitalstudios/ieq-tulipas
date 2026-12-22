import Image from "next/image";
import Link from "@/components/link";
import { Selo } from "@/components/ui";
import { tipoEvento } from "@/lib/eventos";
import { Icone } from "@/components/icone";
import { estadoEvento, hora, partesData, rotuloEstado } from "@/lib/tempo";

type EventoLista = { slug: string; titulo: string; tipo: string; inicio: string; fim: string | null; local: string | null; endereco?: string | null; vagas: number | null; gravacao_url?: string | null; arte_url?: string | null };

/** Linha de evento com o "calendarinho" (dia e mês) à esquerda. */
export function ItemEvento({ e, comData = true }: { e: EventoLista; comData?: boolean }) {
  const t = tipoEvento(e.tipo);
  const est = estadoEvento(e);
  const d = partesData(e.inicio);
  return (
    <Link href={`/agenda/${e.slug}`} className="flex items-center gap-3 h-full rounded-3xl bg-suave p-3 transition hover:bg-linha active:scale-[0.98] sm:gap-4">
      {comData ? (
        <span translate="no" className="notranslate grid h-[4.5rem] w-16 shrink-0 content-center rounded-2xl bg-vermelho text-center text-white">
          <span className="font-titulo text-3xl leading-none">{d.dia}</span>
          <span className="text-xs font-bold uppercase">{d.mes}</span>
          <span className="text-xs">{d.semana}</span>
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
        {e.endereco && <span className="block text-sm text-apagado">{e.endereco}</span>}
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
