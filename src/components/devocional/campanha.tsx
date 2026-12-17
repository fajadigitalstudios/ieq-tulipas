import Link from "next/link";
import { Icone } from "@/components/icone";
import { planoBiblioteca } from "@/conteudo/biblioteca";
import type { campanhaDeHoje } from "@/lib/campanhas";

/** Durante uma campanha nacional, a leitura da campanha aparece como o devocional do dia. */
export function CartaoCampanha({ c }: { c: NonNullable<Awaited<ReturnType<typeof campanhaDeHoje>>> }) {
  const plano = planoBiblioteca(c.campanha.plano);
  const dia = c.diaPlano && plano ? plano.days[c.diaPlano - 1] : null;
  const base = `/estudar/planos/b/${c.campanha.plano}`;
  return (
    <section className="mb-8 overflow-hidden rounded-3xl bg-zinc-950 text-white">
      <div className="p-5 sm:p-7">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amarelo">
          <Icone nome="chama" className="h-4 w-4" /> Campanha Quadrangular {c.campanha.edicao} · Dia {c.dia} de {c.total}
        </p>
        <h2 className="mt-2 font-titulo text-4xl leading-none tracking-wide">{c.campanha.titulo}</h2>
        {dia ? (
          <>
            <p className="mt-3 text-lg font-semibold">{dia.title}</p>
            <p className="text-white/75">{dia.references.join(" · ")}</p>
          </>
        ) : (
          <p className="mt-3 text-white/85">Encerramento da campanha: agradeça a Deus por tudo o que Ele fez nestes dias e reveja o caminho percorrido.</p>
        )}
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Link href={dia ? `${base}?dia=${c.diaPlano}` : base} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-amarelo font-semibold text-zinc-900 hover:brightness-95">
            <Icone nome="livro" className="h-5 w-5" /> {dia ? "Ler a leitura de hoje" : "Ver a série completa"}
          </Link>
          <a href={c.campanha.material} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-white/30 font-semibold hover:border-white">
            Material oficial <Icone nome="externo" className="h-4 w-4" />
          </a>
        </div>
        <p className="mt-3 text-xs text-white/55">Roteiro de leitura da IEQ Tulipas. Textos, vídeos e livreto oficiais ficam no site da Quadrangular.</p>
      </div>
    </section>
  );
}
