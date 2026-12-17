import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";
import { CartaoCurso } from "@/components/cartao-curso";
import { Icone, tons, type NomeIcone, type Tom } from "@/components/icone";
import { Paisagem } from "@/components/paisagem";

export const metadata: Metadata = { title: "Estudar" };

const AREAS: [string, NomeIcone, string, string, Tom][] = [
  ["/estudar/faculdade", "capelo", "Cursos", "Com prova e certificado", "azul"],
  ["/estudar/biblia", "biblia", "Bíblia", "Leia e marque versículos", "vermelho"],
  ["/estudar/planos", "folha", "Planos de leitura", "Um pouco por dia", "amarelo"],
  ["/estudar/meus-documentos", "livro", "Devocionais", "Seus textos e esboços", "amarelo"],
  ["/estudar/jogos", "controle", "Jogos bíblicos", "Mahjong, quizzes e mais", "azul"],
  ["/kids", "tulipa", "Área Kids", "Histórias, músicas e jogos", "roxo"],
];

export default async function Estudar() {
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: livres }, meus] = await Promise.all([
    supabase.from("cursos").select("slug, titulo, subtitulo, capa_url, carga_horaria_min, categoria_comunidade, fonte_nome").not("fonte_nome", "is", null).order("ordem"),
    usuario
      ? supabase
          .from("matriculas")
          .select("curso_id, concluido_em, cursos(slug, titulo, subtitulo, capa_url, carga_horaria_min, categoria_comunidade, fonte_nome)")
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
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-azul/45 text-white">
        <Paisagem arte={2} />
        <Container className="py-8 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amarelo">Estudar</p>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Cresça no seu ritmo</h1>
          <p className="mt-3 max-w-lg text-white/75 sm:text-lg">Cursos com certificado, Bíblia, planos de leitura, devocionais e jogos.</p>
        </Container>
      </header>

      {!!andamento.length && (
        <section className="border-b border-linha py-6 sm:py-8">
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
                <Link href={href} className={`flex h-full items-center gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5 sm:gap-4 sm:p-5 ${tons[tom].cartao}`}>
                  <Icone nome={icone} className={`h-8 w-8 sm:h-9 sm:w-9 ${tons[tom].destaque}`} />
                  <span className="min-w-0">
                    <span className="block font-bold leading-tight">{titulo}</span>
                    <span className="mt-0.5 block text-xs text-apagado sm:text-sm">{texto}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {!!livres?.length && (
        <section className="secao-escura py-8 sm:py-12">
          <Container>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Cursos livres</h2>
                <p className="text-sm text-apagado">Grátis, com prova no final e certificado.</p>
              </div>
              <Link href="/estudar/faculdade" className="shrink-0 text-sm font-semibold underline-offset-4 hover:underline">
                Ver todos →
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
