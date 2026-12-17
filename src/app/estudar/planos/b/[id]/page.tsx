import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { DiasPlano, MarcarDia } from "@/components/planos-tema";
import { CapaPlano, ComecarPlano, ListaDias } from "@/components/biblioteca-planos";
import { TextoFalado } from "@/components/biblia-falada";
import { BIBLIOTECA, chaveProgresso, expandirReferencia, planoBiblioteca } from "@/conteudo/biblioteca";
import { lerCapitulo, livroPorSlug } from "@/lib/biblia";

export function generateStaticParams() {
  return BIBLIOTECA.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/estudar/planos/b/[id]">) {
  const { id } = await params;
  const p = planoBiblioteca(id);
  return { title: p ? `${p.title} · Plano de leitura` : "Plano de leitura", description: p?.description };
}

export default async function PlanoBiblioteca({ params, searchParams }: PageProps<"/estudar/planos/b/[id]">) {
  const { id } = await params;
  const plano = planoBiblioteca(id);
  if (!plano) notFound();
  const sp = await searchParams;
  const total = plano.days.length;
  const base = `/estudar/planos/b/${plano.id}`;
  const resumo = { id: plano.id, title: plano.title, category: plano.category, description: plano.description, durationDays: plano.durationDays, cover: plano.cover, coverAlt: plano.coverAlt };

  // Visão geral do plano
  if (!sp.dia) {
    return (
      <div className="bg-zinc-950 text-white">
        <Container className="max-w-3xl py-6 sm:py-10">
          <Link href="/estudar/planos" className="text-sm font-medium text-white/70 hover:text-white">
            ← Planos de leitura
          </Link>
          <div className="mt-4">
            <CapaPlano p={resumo} prioridade />
          </div>
          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-amarelo">
            {plano.category} · {plano.durationDays} dias
          </p>
          <h1 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{plano.title}</h1>
          <p className="mt-3 text-lg text-white/85">{plano.description}</p>
          <p className="mt-2 text-sm text-white/60">Leitura diária de poucos minutos. Marque cada dia como lido e continue de onde parou.</p>
          <div className="mt-6 [&_.text-apagado]:text-white/70">
            <ComecarPlano id={plano.id} total={total} />
          </div>
        </Container>
        <div className="bg-fundo text-texto">
          <Container className="max-w-3xl py-8">
            <h2 className="mb-3 font-titulo text-3xl tracking-wide">Dias do plano</h2>
            <ListaDias id={plano.id} dias={plano.days.map((d) => ({ day: d.day, title: d.title, refs: d.references.join(" · ") }))} />
          </Container>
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
      const v = await lerCapitulo(livroPorSlug(t.slug)!, t.capitulo);
      return { t, versiculos: (v ?? []).filter(([k]) => !t.inicio || (k >= t.inicio && k <= (t.fim ?? t.inicio))) };
    }),
  );

  return (
    <>
      <header className="bg-zinc-950 text-white">
        <Container className="max-w-3xl py-6 sm:py-8">
          <Link href={base} className="text-sm font-medium text-white/70 hover:text-white">
            ← {plano.title}
          </Link>
          <p className="mt-3 text-sm font-bold uppercase tracking-widest text-amarelo">
            Dia {n} de {total}
          </p>
          <h1 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{dia.title}</h1>
          <p className="mt-2 text-white/80">{dia.references.join(" · ")}</p>
        </Container>
      </header>
      <Container className="max-w-3xl py-6 sm:py-10">
        <DiasPlano slug={plano.id} chave={chaveProgresso(plano.id)} href={base} total={total} aberto={n} />
        <div className="mt-6 space-y-6">
          {textos.map(({ t, versiculos }) => (
            <section key={t.rotulo} className="rounded-3xl border border-linha p-5 sm:p-7">
              <h2 className="font-titulo text-3xl tracking-wide">{t.rotulo}</h2>
              {versiculos.length ? <TextoFalado versiculos={versiculos} titulo={t.rotulo} /> : <p className="mt-2 text-apagado">Abra a Bíblia em {t.rotulo}.</p>}
              <Link href={`/estudar/biblia/${t.slug}/${t.capitulo}`} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
                Abrir {t.livro} {t.capitulo} na Bíblia →
              </Link>
            </section>
          ))}
        </div>
        <div className="mt-8">
          <MarcarDia slug={plano.id} chave={chaveProgresso(plano.id)} href={base} dia={n} total={total} />
        </div>
      </Container>
    </>
  );
}
