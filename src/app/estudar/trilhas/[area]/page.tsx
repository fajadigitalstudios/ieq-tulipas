import { notFound } from "next/navigation";
import Link from "@/components/link";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { CapaCurso } from "@/components/capa-curso";
import { FileiraCursos } from "@/components/cartao-curso";
import { areaTrilha, montarTrilhas, porProcura } from "@/lib/trilhas";
import { duracao } from "@/lib/tempo";

const BOTAO = "inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-7 text-lg font-bold transition active:scale-95";
const FOLHA = "rounded-[2.25rem] rounded-br-lg";

export async function generateMetadata({ params }: PageProps<"/estudar/trilhas/[area]">) {
  const { area } = await params;
  const a = areaTrilha(area);
  return { title: a ? `${a.nome} · Cursos grátis` : "Trilhas", description: a?.texto };
}

/** Página de convite de uma área: a promessa, o curso mais procurado em destaque e, abaixo, tema por tema. */
export default async function AreaTrilha({ params }: PageProps<"/estudar/trilhas/[area]">) {
  const { area: id } = await params;
  if (!areaTrilha(id)) notFound();
  const areas = await montarTrilhas();
  const area = areas.find((a) => a.id === id);
  if (!area) notFound();
  const temas = area.subgrupos.filter((s) => s.cursos.length);
  const emBreve = area.subgrupos.filter((s) => !s.cursos.length);
  const outras = areas.filter((a) => a.id !== id && a.total);
  const cursos = temas.flatMap((s) => s.cursos);
  const visto = [...cursos].sort(porProcura)[0];
  // Sem nenhuma visita ainda, o destaque é o escolhido no painel ou o primeiro da área
  const destaque = visto?.posicao !== Infinity ? visto : (cursos.find((c) => c.destaque_home) ?? cursos[0]);
  const aulas = cursos.reduce((n, c) => n + c.aulas, 0);

  return (
    <>
      <header className={`rounded-b-[2.25rem] rounded-br-lg ${area.liso}`}>
        <Container className="grid grid-cols-1 gap-8 py-7 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12">
          <div>
            <nav className="text-sm font-semibold" aria-label="Caminho">
              <Link href="/estudar/trilhas" className="inline-flex min-h-10 items-center underline underline-offset-4">
                Trilhas
              </Link>{" "}
              <span aria-hidden>›</span> {area.nome}
            </nav>
            <h1 className="mt-2 text-balance font-titulo text-[clamp(2.3rem,12.4vw,3.6rem)] leading-[0.95] tracking-wide sm:text-7xl xl:text-8xl">{area.nome}</h1>
            <p className="mt-3 text-2xl font-bold leading-tight">{area.chamada}</p>
            <p className="mt-2 max-w-xl leading-relaxed sm:text-lg">{area.texto}</p>
            {area.total > 0 && (
              <>
                <a href="#temas" className={`${BOTAO} mt-6 bg-zinc-900 text-white`}>
                  Escolher um curso
                </a>
                <p className="mt-4 font-semibold">
                  {area.total} {area.total > 1 ? "cursos" : "curso"}, {aulas} aulas em vídeo. Tudo grátis, no seu ritmo e com certificado.
                </p>
              </>
            )}
          </div>
          {destaque && (
            <Link href={`/estudar/trilhas/curso/${destaque.slug}`} className={`block overflow-hidden bg-white text-zinc-900 transition active:scale-[0.98] ${FOLHA}`}>
              <span className="relative block aspect-video overflow-hidden">
                {destaque.capa_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a capa pode vir de outro site (miniatura do YouTube)
                  <img src={destaque.capa_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <CapaCurso slug={destaque.slug} titulo={destaque.titulo} categoria={destaque.categoria_comunidade} />
                )}
              </span>
              <span className="block p-5">
                <span className="text-sm font-bold">{destaque.posicao !== Infinity ? "O mais visto desta área" : "Um bom começo"}</span>
                <span className="block text-2xl font-bold leading-tight">{destaque.titulo}</span>
                {destaque.subtitulo && <span className="mt-1 block text-zinc-700">{destaque.subtitulo}</span>}
                <span className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-zinc-600">{[`${destaque.aulas} aulas`, destaque.carga_horaria_min ? duracao(destaque.carga_horaria_min * 60) : null].filter(Boolean).join(", ")}</span>
                  <span className={`${BOTAO} min-h-12! bg-zinc-900 text-base! text-white`}>
                    <Icone nome="play" className="h-5 w-5" /> Quero este curso
                  </span>
                </span>
              </span>
            </Link>
          )}
        </Container>
      </header>

      {temas.length > 1 && (
        <nav id="temas" aria-label="Temas" className="sticky top-14 z-20 scroll-mt-14 border-b border-linha bg-fundo sm:top-16 sm:scroll-mt-16">
          <Container>
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none]">
              {temas.map((s) => (
                <li key={s.id} className="shrink-0">
                  <a href={`#${s.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-suave px-4 text-sm font-bold transition hover:bg-linha active:scale-95">
                    <Icone nome={s.icone} className="h-5 w-5" /> {s.titulo}
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </nav>
      )}

      <div id={temas.length > 1 ? undefined : "temas"} className="scroll-mt-20">
        {temas.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-32 pt-9 sm:pt-14">
            <Container>
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{s.titulo}</h2>
                  {s.texto && <p className="mt-1 max-w-2xl text-apagado">{s.texto}</p>}
                </div>
                {s.cursos.length > 4 && (
                  <Link href={`/estudar/trilhas/${area.id}/${s.id}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-suave px-4 text-sm font-bold transition hover:bg-linha active:scale-95">
                    Ver os {s.cursos.length}
                  </Link>
                )}
              </div>
              <FileiraCursos cursos={s.cursos.slice(0, 8)} />
            </Container>
          </section>
        ))}
      </div>

      <Container className="pb-4 pt-12 sm:pt-16">
        {!area.total && <p className="mb-10 text-lg">Os cursos desta trilha estão sendo preparados pela liderança.</p>}
        {emBreve.length > 0 && (
          <p className="mb-10 text-apagado">
            <strong className="text-texto">Em breve:</strong> {emBreve.map((s) => s.titulo).join(", ")}.
          </p>
        )}
        <h2 className="mb-4 font-titulo text-4xl leading-none tracking-wide">Veja também</h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {outras.map((a) => (
            <li key={a.id}>
              <Link href={`/estudar/trilhas/${a.id}`} className={`flex h-full items-center gap-4 rounded-3xl rounded-br-md p-4 transition active:scale-[0.98] ${a.liso}`}>
                <Icone nome={a.icone} className="h-9 w-9 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-tight">{a.nome}</span>
                  <span className="block text-sm">{a.chamada}</span>
                </span>
                <span className="text-xl" aria-hidden>
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
