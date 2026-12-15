import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Container, TopoPagina } from "@/components/ui";
import { JogoMemoria } from "@/components/jogo-memoria";
import { JOGOS_ADULTOS } from "@/components/jogos-adultos/catalogo";

export const metadata: Metadata = { title: "Jogos bíblicos" };

export default async function Jogos() {
  const supabase = await criarClienteServidor();
  const [usuario, { data: ranking }, { data: quiz }] = await Promise.all([
    usuarioAtual(),
    supabase.rpc("ranking", { p_jogo: "memoria_biblica", p_limite: 10 }),
    supabase.from("quizzes").select("id, titulo").is("curso_id", null).order("semana", { ascending: false }).limit(1).maybeSingle(),
  ]);

  return (
    <>
      <TopoPagina titulo="Jogos bíblicos" resumo="Aprenda brincando, sozinho ou em grupo." voltar={{ href: "/estudar", rotulo: "Estudar" }}>
        <div className="mt-5 flex flex-wrap gap-2">
          {quiz && (
            <Link href={`/estudar/quiz/${quiz.id}`} className="rounded-full bg-texto px-5 py-2.5 text-sm font-semibold text-fundo">
              {quiz.titulo}
            </Link>
          )}
          <Link href="/estudar/jogos/game-show" className="rounded-full border border-texto px-5 py-2.5 text-sm font-semibold">
            Game show do grupo
          </Link>
        </div>
      </TopoPagina>
      <Container className="pt-10">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {JOGOS_ADULTOS.map((j) => (
            <li key={j.slug}>
              <Link href={`/estudar/jogos/${j.slug}`} className={`flex h-full flex-col rounded-3xl bg-gradient-to-br ${j.cor} p-6 text-white shadow-lg transition hover:-translate-y-1`}>
                <span className="text-5xl" aria-hidden>{j.emoji}</span>
                <span className="mt-3 font-titulo text-4xl leading-none tracking-wide">{j.titulo}</span>
                <span className="mt-2 text-white/85">{j.resumo}</span>
                <span className="mt-auto pt-4 font-semibold">Jogar →</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_320px]">
        <section>
          <h2 className="mb-4 font-titulo text-3xl tracking-wide">Memória bíblica</h2>
          <JogoMemoria logado={!!usuario} />
          {!usuario && <p className="mt-3 text-sm text-apagado">Entre na sua conta para aparecer no ranking.</p>}
        </section>
        <aside className="h-fit rounded-3xl bg-suave p-6">
          <h2 className="font-titulo text-3xl tracking-wide">Ranking</h2>
          <ol className="mt-3 space-y-2">
            {(ranking ?? []).map((r, i) => (
              <li key={i} className="flex justify-between">
                <span>
                  {i + 1}. {r.apelido}
                </span>
                <strong>{r.recorde}</strong>
              </li>
            ))}
            {!ranking?.length && <li className="text-apagado">Seja o primeiro!</li>}
          </ol>
        </aside>
      </Container>
    </>
  );
}
