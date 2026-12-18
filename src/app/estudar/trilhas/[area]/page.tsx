import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/ui";
import { Icone, Selo } from "@/components/icone";
import { FileiraCursos } from "@/components/cartao-curso";
import { AREAS_TRILHA, areaTrilha, montarTrilhas } from "@/lib/trilhas";

export async function generateMetadata({ params }: PageProps<"/estudar/trilhas/[area]">) {
  const { area } = await params;
  const a = areaTrilha(area);
  return { title: a ? `${a.nome} · Trilhas` : "Trilhas", description: a?.texto };
}

export default async function AreaTrilha({ params }: PageProps<"/estudar/trilhas/[area]">) {
  const { area: id } = await params;
  if (!areaTrilha(id)) notFound();
  const area = (await montarTrilhas()).find((a) => a.id === id);
  if (!area) notFound();
  const comCursos = area.subgrupos.filter((s) => s.cursos.length);
  const rotuloSub = area.id === "ministerios" ? "ministério" : area.id === "grupos" ? "grupo" : "tema";

  return (
    <>
      <header className={`bg-linear-to-br ${area.cor} text-white`}>
        <Container className="relative overflow-hidden py-8 sm:py-14">
          <span className="pointer-events-none absolute -right-8 top-2 opacity-10" aria-hidden>
            <Icone nome={area.icone} className="h-56 w-56" />
          </span>
          <nav className="text-sm font-semibold text-white/75" aria-label="Caminho">
            <Link href="/estudar/trilhas" className="hover:text-white">Trilhas</Link> <span aria-hidden>›</span> <span className="text-white">{area.nome}</span>
          </nav>
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-amarelo">Trilha {area.passo} de {AREAS_TRILHA.length} · {area.tipo}</p>
          <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">{area.nome}</h1>
          <p className="mt-3 max-w-xl text-white/85 sm:text-lg">{area.texto}</p>
          <p className="mt-4 text-sm font-semibold text-white/75">
            {area.subgrupos.length} {rotuloSub}s · {area.total ? `${area.total} curso${area.total > 1 ? "s" : ""}` : "cursos em preparação"}
          </p>
        </Container>
      </header>

      <Container className="py-8 sm:py-12">
        <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">{area.id === "ministerios" ? "Escolha onde quer servir" : area.id === "grupos" ? "Escolha o seu grupo" : "Escolha um tema"}</h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {area.subgrupos.map((s) => (
            <li key={s.id}>
              <Link href={`/estudar/trilhas/${area.id}/${s.id}`} className="flex h-full flex-col gap-3 rounded-2xl border border-linha bg-fundo p-4 transition hover:-translate-y-0.5 hover:border-texto hover:shadow-md">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${s.claro} ${s.textoCor}`} aria-hidden>
                  <Icone nome={s.icone} className="h-6 w-6" />
                </span>
                <span className="font-bold leading-snug">{s.titulo}</span>
                <span className={`mt-auto text-xs font-semibold ${s.cursos.length ? "text-texto" : "text-apagado"}`}>
                  {s.cursos.length ? `${s.cursos.length} curso${s.cursos.length > 1 ? "s" : ""}` : "Em breve"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {comCursos.map((s) => (
        <section key={s.id} className="border-t border-linha py-8 sm:py-10">
          <Container>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-3 font-titulo text-2xl tracking-wide sm:text-3xl">
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${s.claro} ${s.textoCor}`} aria-hidden>
                  <Icone nome={s.icone} className="h-5 w-5" />
                </span>
                {s.titulo}
              </h2>
              <Link href={`/estudar/trilhas/${area.id}/${s.id}`} className="shrink-0 text-sm font-semibold underline underline-offset-4">
                Ver todos
              </Link>
            </div>
            <FileiraCursos cursos={s.cursos} />
          </Container>
        </section>
      ))}

      {!comCursos.length && (
        <Container className="pb-12">
          <div className="flex items-start gap-3 rounded-3xl bg-suave p-5">
            <Selo nome={area.icone} tom={area.tom} tamanho="sm" />
            <p className="text-apagado">Os cursos desta trilha estão sendo preparados pela liderança. Volte em breve!</p>
          </div>
        </Container>
      )}
    </>
  );
}
