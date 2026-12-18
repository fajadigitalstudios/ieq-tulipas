import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { Icone, Selo } from "@/components/icone";
import { FileiraCursos } from "@/components/cartao-curso";
import { montarTrilhas } from "@/lib/trilhas";

export const metadata: Metadata = { title: "Trilhas de formação", description: "Cursos grátis da IEQ Tulipas para cada fase da caminhada: Primeiros Passos, Escola da Palavra, Grupos Missionários, Servir com Propósito, Espaço Cidadania e Empreendedorismo." };

export default async function Trilhas() {
  const areas = await montarTrilhas();
  const todos = areas.flatMap((a) => a.subgrupos.flatMap((s) => s.cursos));
  const destaques = [...todos.filter((c) => c.destaque_home), ...todos.filter((c) => !c.destaque_home)].slice(0, 8);

  return (
    <>
      <header className="secao-escura">
        <Container className="py-8 sm:py-14">
          <Link href="/estudar" className="text-sm font-medium text-apagado hover:text-texto">
            ← Estudar
          </Link>
          <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-amarelo">Formação IEQ Tulipas</p>
          <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Trilhas</h1>
          <p className="mt-3 max-w-xl text-apagado sm:text-lg">Um caminho para cada fase da sua caminhada. Cursos grátis, no seu ritmo, pelo celular, com certificado.</p>
          <ul className="mt-5 flex flex-wrap gap-2 text-xs font-semibold sm:text-sm">
            {[
              ["check", "100% grátis"],
              ["celular", "No celular"],
              ["medalha", "Com certificado"],
            ].map(([i, t]) => (
              <li key={t} className="inline-flex items-center gap-1.5 rounded-full border border-linha px-3 py-1.5">
                <Icone nome={i as "check"} className="h-4 w-4 text-amarelo" /> {t}
              </li>
            ))}
          </ul>
        </Container>
      </header>

      <Container className="py-8 sm:py-12">
        <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Escolha a sua trilha</h2>
        <p className="mt-1 text-apagado">Siga na ordem ou comece por onde o seu coração mandar.</p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">
          {areas.map((a) => (
            <li key={a.id}>
              <Link href={`/estudar/trilhas/${a.id}`} className={`group relative flex h-full flex-col overflow-hidden rounded-3xl bg-linear-to-br ${a.cor} p-5 text-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:p-6`}>
                <span className="pointer-events-none absolute -right-6 -top-6 opacity-15" aria-hidden>
                  <Icone nome={a.icone} className="h-40 w-40" />
                </span>
                <span className="flex items-center gap-3">
                  <Selo nome={a.icone} tom={a.tom} />
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-widest text-white/70">
                      Trilha {a.passo} · {a.tipo}
                    </span>
                    <span className="block font-titulo text-3xl leading-none tracking-wide sm:text-4xl">{a.nome}</span>
                  </span>
                </span>
                <span className="mt-3 block max-w-md text-white/85">{a.texto}</span>
                <span className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm font-semibold">
                  <span className="text-white/75">
                    {a.subgrupos.length} {a.id === "ministerios" ? "ministérios" : a.id === "grupos" ? "grupos" : "temas"} · {a.total ? `${a.total} curso${a.total > 1 ? "s" : ""}` : "cursos em breve"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-zinc-900 group-hover:bg-amarelo">
                    Entrar <Icone nome="seta" className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Container>

      {destaques.length > 0 && (
        <section className="border-t border-linha py-8 sm:py-12">
          <Container>
            <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Cursos para começar agora</h2>
            <p className="mb-5 mt-1 text-apagado">Os mais procurados das trilhas.</p>
            <FileiraCursos cursos={destaques} />
          </Container>
        </section>
      )}

      {areas
        .filter((a) => a.total > 0)
        .map((a) => (
          <section key={a.id} className="border-t border-linha py-8 sm:py-10">
            <Container>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-apagado">Trilha {a.passo}</p>
                  <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">{a.nome}</h2>
                </div>
                <Link href={`/estudar/trilhas/${a.id}`} className="shrink-0 text-sm font-semibold underline underline-offset-4">
                  Ver tudo
                </Link>
              </div>
              <FileiraCursos cursos={a.subgrupos.flatMap((s) => s.cursos).slice(0, 8)} />
            </Container>
          </section>
        ))}
    </>
  );
}
