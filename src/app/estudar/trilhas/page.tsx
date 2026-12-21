import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { CartoesAreas } from "@/components/cartoes-areas";
import { FileiraCursos } from "@/components/cartao-curso";
import { montarTrilhas, porProcura } from "@/lib/trilhas";

export const metadata: Metadata = { title: "Trilhas de formação", description: "Cursos grátis da IEQ Tulipas em quatro áreas: Vida com Jesus, Ministérios, Empreendedorismo e Cidadania." };

export default async function Trilhas() {
  const areas = await montarTrilhas();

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
        <h2 className="mb-5 font-titulo text-3xl tracking-wide sm:text-4xl">O que você quer aprender?</h2>
        <CartoesAreas areas={areas} completo />
      </Container>

      {areas.map((a) => {
        const cursos = a.subgrupos.flatMap((s) => s.cursos).sort(porProcura).slice(0, 8);
        return cursos.length ? (
          <section key={a.id} className="border-t border-linha py-8 sm:py-12">
            <Container>
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">{a.nome}</h2>
                  <p className="mt-1 text-apagado">{a.chamada}</p>
                </div>
                <Link href={`/estudar/trilhas/${a.id}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-suave px-4 text-sm font-bold transition hover:bg-linha active:scale-95">
                  {a.total > cursos.length ? `Ver os ${a.total}` : "Ver área"}
                </Link>
              </div>
              <FileiraCursos cursos={cursos} />
            </Container>
          </section>
        ) : null;
      })}
    </>
  );
}
