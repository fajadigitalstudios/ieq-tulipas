import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Container, TopoPagina, FOLHA } from "@/components/ui";
import { CartaoCurso } from "@/components/cartao-curso";
import { Icone, tons, type NomeIcone, type Tom } from "@/components/icone";

export const metadata: Metadata = { title: "Estudar a Bíblia online e de graça", description: "Bíblia para ler e ouvir, planos de leitura, cursos grátis e jogos bíblicos: tudo para estudar a Palavra no seu ritmo, no site da IEQ Tulipas." };

const AREAS: [string, NomeIcone, string, string, Tom][] = [
  ["/estudar/trilhas", "capelo", "Trilhas", "Com prova e certificado", "roxo"],
  ["/estudar/biblia", "biblia", "Bíblia", "Leia e marque versículos", "amarelo"],
  ["/estudar/planos", "folha", "Planos de leitura", "Um pouco por dia", "amarelo"],
  ["/estudar/meus-documentos", "livro", "Devocionais", "Seus textos e esboços", "amarelo"],
  ["/estudar/jogos", "controle", "Jogos bíblicos", "Mahjong, quizzes e mais", "roxo"],
  ["/kids", "tulipa", "Área Kids", "Histórias, músicas e jogos", "vermelho"],
];

export default async function Estudar() {
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: livres }, meus] = await Promise.all([
    supabase.from("cursos").select("slug, titulo, subtitulo, capa_url, carga_horaria_min, categoria_comunidade, fonte_nome").not("fonte_nome", "is", null).order("ordem").limit(12),
    usuario
      ? supabase
          .from("matriculas")
          .select("curso_id, concluido_em, cursos(slug, titulo, subtitulo, capa_url, carga_horaria_min, categoria_comunidade, fonte_nome, quizzes(id))")
          .eq("user_id", usuario.id)
          .is("concluido_em", null)
          .then((r) => r.data ?? [])
      : Promise.resolve([]),
  ]);

  // Progresso de cada curso em andamento
  let andamento: { c: NonNullable<(typeof meus)[number]["cursos"]>; pct: number }[] = [];
  if (usuario && meus.length) {
    const ids = meus.map((m) => m.curso_id);
    const [{ data: aulas }, { data: feitas }] = await Promise.all([
      supabase.from("aulas").select("curso_id").in("curso_id", ids),
      supabase.from("progresso_aulas").select("curso_id").eq("user_id", usuario.id).eq("concluida", true).in("curso_id", ids),
    ]);
    const conta = (lista: { curso_id: string }[] | null, id: string) => (lista ?? []).filter((x) => x.curso_id === id).length;
    andamento = meus
      .filter((m) => m.cursos)
      .map((m) => {
        const total = conta(aulas, m.curso_id);
        return { c: m.cursos!, pct: total ? Math.round((conta(feitas, m.curso_id) / total) * 100) : 0 };
      });
  }

  return (
    <>
      <TopoPagina titulo="Cresça no seu ritmo" resumo="Cursos com certificado, Bíblia, planos de leitura, devocionais e jogos." cor="roxo" icone="capelo" />

      {!!andamento.length && (
        <section className="pt-6 sm:pt-10">
          <Container>
            <h2 className="font-titulo text-3xl tracking-wide">Continue estudando</h2>
            <ul className="-mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-4 [&>li]:w-56 [&>li]:shrink-0 [&>li]:snap-start sm:[&>li]:w-auto">
              {andamento.map(({ c, pct }) => (
                <li key={c.slug}>
                  <CartaoCurso c={c} progresso={pct} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section className="py-6 sm:py-10">
        <Container>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {AREAS.map(([href, icone, titulo, texto, tom]) => (
              <li key={href}>
                <Link href={href} className={`flex h-full min-h-36 flex-col justify-between gap-3 p-4 transition active:scale-[0.97] sm:p-6 ${FOLHA} ${tons[tom].cartao}`}>
                  <Icone nome={icone} className={`h-10 w-10 sm:h-12 sm:w-12 ${tons[tom].destaque}`} />
                  <span className="min-w-0">
                    <span className="block font-bold leading-tight sm:text-xl">{titulo}</span>
                    <span className="mt-0.5 block text-sm leading-snug">{texto}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {!!livres?.length && (
        <section className="py-6 sm:py-10">
          <Container>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Cursos livres</h2>
                <p className="text-sm text-apagado">Grátis, com prova no final e certificado.</p>
              </div>
              <Link href="/estudar/trilhas" className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-suave px-4 text-sm font-bold hover:bg-linha">
                Ver todos
              </Link>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {livres.map((c) => (
                <li key={c.slug}>
                  <CartaoCurso c={c} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
