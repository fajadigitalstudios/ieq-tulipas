import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { CartaoCurso } from "@/components/cartao-curso";
import { areaTrilha, montarTrilhas } from "@/lib/trilhas";
import { duracao } from "@/lib/tempo";

async function achar(area: string, sub: string) {
  if (!areaTrilha(area)) return null;
  const a = (await montarTrilhas()).find((x) => x.id === area);
  const s = a?.subgrupos.find((x) => x.id === sub);
  return a && s ? { a, s } : null;
}

export async function generateMetadata({ params }: PageProps<"/estudar/trilhas/[area]/[sub]">) {
  const { area, sub } = await params;
  const r = await achar(area, sub);
  return { title: r ? `${r.s.titulo} · ${r.a.nome}` : "Trilhas", description: r?.s.texto ?? r?.a.texto };
}

export default async function SubgrupoTrilha({ params }: PageProps<"/estudar/trilhas/[area]/[sub]">) {
  const { area, sub } = await params;
  const r = await achar(area, sub);
  if (!r) notFound();
  const { a, s } = r;
  const aulas = s.cursos.reduce((n, c) => n + c.aulas, 0);
  const minutos = s.cursos.reduce((n, c) => n + (c.carga_horaria_min ?? 0), 0);
  const outros = a.subgrupos.filter((x) => x.id !== s.id);

  return (
    <>
      <header className="secao-escura">
        <Container className="py-8 sm:py-12">
          <nav className="text-sm font-semibold text-apagado" aria-label="Caminho">
            <Link href="/estudar/trilhas" className="hover:text-texto">Trilhas</Link> <span aria-hidden>›</span>{" "}
            <Link href={`/estudar/trilhas/${a.id}`} className="hover:text-texto">{a.nome}</Link>
          </nav>
          <div className="mt-5 flex items-center gap-4">
            <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl ${s.claro} ${s.textoCor}`} aria-hidden>
              <Icone nome={s.icone} className="h-8 w-8" />
            </span>
            <h1 className="font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{s.titulo}</h1>
          </div>
          {s.texto && <p className="mt-3 max-w-2xl text-apagado sm:text-lg">{s.texto}</p>}
          <p className="mt-4 text-sm font-semibold text-apagado">
            {s.cursos.length ? [`${s.cursos.length} curso${s.cursos.length > 1 ? "s" : ""}`, aulas ? `${aulas} aulas` : null, minutos ? duracao(minutos * 60) : null].filter(Boolean).join(" · ") : "Cursos em preparação"}
          </p>
        </Container>
      </header>

      <Container className="py-6 sm:py-10">
        {s.cursos.length ? (
          <>
            <h2 className="font-titulo text-3xl tracking-wide">Cursos da trilha</h2>
            <p className="text-sm text-apagado">Faça na ordem: cada curso prepara para o próximo.</p>
            <ol className="mt-3 max-w-3xl divide-y divide-linha">
              {s.cursos.map((c, i) => (
                <li key={c.slug} className="flex items-start gap-3">
                  <span className="mt-4 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-texto text-xs font-bold text-fundo">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <CartaoCurso c={c} variante="linha" />
                  </div>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <div className="max-w-2xl rounded-3xl bg-suave p-6">
            <p className="font-titulo text-2xl tracking-wide">Em breve</p>
            <p className="mt-1 text-apagado">A liderança está preparando os cursos desta trilha. Enquanto isso, conheça as outras opções abaixo.</p>
          </div>
        )}

        {outros.length > 0 && (
          <section className="mt-10">
            <h2 className="font-titulo text-2xl tracking-wide">Outros em {a.nome}</h2>
            <ul className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {outros.map((o) => (
                <li key={o.id} className="shrink-0">
                  <Link href={`/estudar/trilhas/${a.id}/${o.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-linha px-4 text-sm font-semibold hover:border-texto">
                    <Icone nome={o.icone} className={`h-4 w-4 ${o.textoCor}`} /> {o.titulo}
                    {o.cursos.length > 0 && <span className="text-apagado">{o.cursos.length}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}
