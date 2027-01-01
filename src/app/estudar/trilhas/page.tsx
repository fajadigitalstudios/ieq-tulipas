import type { Metadata } from "next";
import Link from "@/components/link";
import { Container, TopoPagina } from "@/components/ui";
import { CartoesAreas } from "@/components/cartoes-areas";
import { FileiraCursos } from "@/components/cartao-curso";
import { montarTrilhas, porProcura } from "@/lib/trilhas";

export const metadata: Metadata = { title: "Cursos online grátis com certificado", description: "Cursos grátis em vídeo: vida cristã, ministérios, música, idiomas, finanças, MEI, profissões e cidadania. Os que têm prova final dão certificado." };

export default async function Trilhas() {
  const areas = await montarTrilhas();

  return (
    <>
      <TopoPagina titulo="Trilhas" resumo="Um caminho para cada fase da sua caminhada. Cursos grátis, no seu ritmo, pelo celular e com certificado." voltar={{ href: "/estudar", rotulo: "Estudar" }} cor="roxo" icone="capelo" />

      <Container className="py-8 sm:py-12">
        <h2 className="mb-5 font-titulo text-3xl tracking-wide sm:text-4xl">O que você quer aprender?</h2>
        <CartoesAreas areas={areas} completo />
      </Container>

      {areas.map((a) => {
        const cursos = a.subgrupos.flatMap((s) => s.cursos).sort(porProcura).slice(0, 8);
        return cursos.length ? (
          <section key={a.id} className="py-6 sm:py-8">
            <Container>
              <div className="mb-4 flex items-center max-[359px]:flex-wrap justify-between gap-4">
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
