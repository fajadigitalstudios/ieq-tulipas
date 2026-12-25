import Image from "next/image";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { DiasPlano, MarcarDia } from "@/components/planos-tema";
import { ComecarPlano, ListaDias } from "@/components/biblioteca-planos";
import { TextoFalado } from "@/components/biblia-falada";
import { BIBLIOTECA, chaveProgresso, expandirReferencia, planoBiblioteca } from "@/conteudo/biblioteca";
import { VERSAO_LIVRE, lerCapitulo, livroPorSlug } from "@/lib/biblia";
import { LeitorBiblia } from "@/components/leitor-biblia";
import { marcadosDoCapitulo } from "@/lib/biblia-marcados";

export function generateStaticParams() {
  return BIBLIOTECA.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/estudar/planos/b/[id]">) {
  const { id } = await params;
  const p = planoBiblioteca(id);
  return { title: p ? `${p.title} · Plano de leitura` : "Plano de leitura", description: p && `Plano de leitura bíblica grátis de ${p.durationDays} dias. ${p.description}` };
}

function Voltar({ href, rotulo, claro }: { href: string; rotulo: string; claro?: boolean }) {
  return (
    <Link href={href} aria-label={rotulo} className={`grid h-11 w-11 place-items-center rounded-full text-xl backdrop-blur ${claro ? "bg-black/45 text-white" : "bg-suave"}`}>
      ←
    </Link>
  );
}

export default async function PlanoBiblioteca({ params, searchParams }: PageProps<"/estudar/planos/b/[id]">) {
  const { id } = await params;
  const plano = planoBiblioteca(id);
  if (!plano) notFound();
  const sp = await searchParams;
  const total = plano.days.length;
  const base = `/estudar/planos/b/${plano.id}`;

  // Visão geral do plano
  if (!sp.dia) {
    const livros = new Set(plano.days.flatMap((d) => d.references.flatMap((r) => expandirReferencia(r).map((t) => t.livro))));
    return (
      <div className="mx-auto max-w-3xl">
        <div className="relative sm:mt-6 sm:px-4">
          <span className="relative block aspect-[3/2] overflow-hidden bg-zinc-900 sm:rounded-3xl">
            <Image src={plano.cover} alt={`${plano.title}, ${plano.durationDays} dias. ${plano.coverAlt}`} fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
          </span>
          <div className="absolute left-3 top-3 sm:left-7">
            <Voltar href="/estudar/planos" rotulo="Voltar aos planos" claro />
          </div>
        </div>
        <div className="px-4 pt-5">
          <p className="text-sm font-bold text-amarelo-escuro">{plano.category}</p>
          <h1 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{plano.title}</h1>
          <ul className="mt-4 grid grid-cols-3 gap-2 text-center">
            <li className="rounded-2xl bg-suave p-3">
              <strong className="block text-xl">{plano.durationDays}</strong>
              <span className="text-xs text-apagado">dias</span>
            </li>
            <li className="rounded-2xl bg-suave p-3">
              <strong className="block text-xl">{livros.size}</strong>
              <span className="text-xs text-apagado">{livros.size === 1 ? "livro" : "livros"}</span>
            </li>
            <li className="rounded-2xl bg-suave p-3">
              <strong className="block text-xl">~{Math.max(5, Math.round((plano.days.reduce((n, d) => n + d.references.flatMap(expandirReferencia).length, 0) / total) * 6))}</strong>
              <span className="text-xs text-apagado">min por dia</span>
            </li>
          </ul>
          <p className="mt-4 text-lg leading-relaxed">{plano.description}</p>
          <div className="sticky bottom-20 z-10 -mx-4 mt-5 bg-fundo/95 px-4 py-3 backdrop-blur md:bottom-4">
            <ComecarPlano id={plano.id} total={total} />
          </div>
          <h2 className="mb-3 mt-6 text-xl font-bold">Dias do plano</h2>
          <ListaDias id={plano.id} dias={plano.days.map((d) => ({ day: d.day, title: d.title, refs: d.references.join(" · ") }))} />
          <div className="h-10" />
        </div>
      </div>
    );
  }

  // Leitura de um dia
  const n = Math.min(Math.max(Number(sp.dia) || 1, 1), total);
  const dia = plano.days[n - 1];
  const trechos = dia.references.flatMap(expandirReferencia);
  const textos = await Promise.all(
    trechos.map(async (t) => {
      const livro = livroPorSlug(t.slug)!;
      const [v, m] = await Promise.all([lerCapitulo(livro, t.capitulo), marcadosDoCapitulo(livro.usfm, t.capitulo)]);
      return { t, livro, m, versiculos: (v ?? []).filter(([k]) => !t.inicio || (k >= t.inicio && k <= (t.fim ?? t.inicio))) };
    }),
  );

  return (
    <>
      <div className="sticky top-16 z-20 border-b border-linha bg-fundo/95 backdrop-blur">
        <Container className="flex max-w-3xl items-center gap-3 py-2">
          <Voltar href={base} rotulo={`Voltar para ${plano.title}`} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{plano.title}</p>
            <p className="text-xs text-apagado">
              Dia {n} de {total}
            </p>
          </div>
        </Container>
        <div className="h-1 bg-suave">
          <div className="h-full bg-amarelo" style={{ width: `${Math.round((n / total) * 100)}%` }} />
        </div>
      </div>
      <Container className="max-w-3xl py-5 sm:py-8">
        <DiasPlano slug={plano.id} chave={chaveProgresso(plano.id)} href={base} total={total} aberto={n} />
        <h1 className="mt-5 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{dia.title}</h1>
        <p className="mt-1 text-apagado">{dia.references.join(" · ")}</p>
        <div className="mt-6 space-y-10">
          {textos.map(({ t, livro, m, versiculos }) => (
            <section key={t.rotulo}>
              <div className="flex items-baseline justify-between gap-3 border-b border-linha pb-2">
                <h2 className="font-titulo text-3xl tracking-wide">{t.rotulo}</h2>
                <Link href={`/estudar/biblia/${t.slug}/${t.capitulo}`} className="inline-flex min-h-10 shrink-0 items-center gap-1 text-sm font-semibold text-apagado hover:text-texto">
                  <Icone nome="biblia" className="h-4 w-4" /> Abrir
                </Link>
              </div>
              {versiculos.length ? (
                <LeitorBiblia usfm={livro.usfm} livroNome={livro.nome} capitulo={t.capitulo} versao={VERSAO_LIVRE.sigla} logado={m.logado} iniciais={m.marcados} caminho={`${base}?dia=${n}`}>
                  <TextoFalado versiculos={versiculos} titulo={t.rotulo} />
                </LeitorBiblia>
              ) : (
                <p className="mt-2 text-apagado">Abra a Bíblia em {t.rotulo}.</p>
              )}
            </section>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-suave p-4">
          <MarcarDia slug={plano.id} chave={chaveProgresso(plano.id)} href={base} dia={n} total={total} />
        </div>
      </Container>
    </>
  );
}
