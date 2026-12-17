import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";
import { JogoMemoria } from "@/components/jogo-memoria";
import { JOGOS_ADULTOS } from "@/components/jogos-adultos/catalogo";
import { Paisagem } from "@/components/paisagem";

export const metadata: Metadata = { title: "Jogos bíblicos" };

const medalhas = ["🥇", "🥈", "🥉"];

export default async function Jogos() {
  const supabase = await criarClienteServidor();
  const [usuario, { data: ranking }, { data: quiz }] = await Promise.all([
    usuarioAtual(),
    supabase.rpc("ranking", { p_jogo: "memoria_biblica", p_limite: 10 }),
    supabase.from("quizzes").select("id, titulo").is("curso_id", null).order("semana", { ascending: false }).limit(1).maybeSingle(),
  ]);

  return (
    <>
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-indigo-950 via-blue-900 to-sky-800 text-white">
        <Paisagem arte={4} />
        <Container className="py-8 sm:py-12">
          <Link href="/estudar" className="text-sm font-medium text-white/70 hover:text-white">
            ← Estudar
          </Link>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Jogos bíblicos 🎮</h1>
          <p className="mt-2 max-w-xl text-white/80">Aprenda brincando, sozinho ou em grupo.</p>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:gap-3">
            {quiz && (
              <Link href={`/estudar/quiz/${quiz.id}`} className="flex flex-col rounded-2xl bg-amarelo p-3 text-texto transition hover:-translate-y-0.5 sm:min-w-56 sm:p-4">
                <span className="text-2xl" aria-hidden>
                  ⭐
                </span>
                <span className="mt-1 text-xs font-bold uppercase tracking-widest">Desafio</span>
                <span className="line-clamp-2 text-sm font-semibold leading-snug">{quiz.titulo}</span>
              </Link>
            )}
            <Link href="/estudar/jogos/game-show" className="flex flex-col rounded-2xl bg-white/10 p-3 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20 sm:min-w-56 sm:p-4">
              <span className="text-2xl" aria-hidden>
                🎤
              </span>
              <span className="mt-1 text-xs font-bold uppercase tracking-widest text-white/70">Em grupo</span>
              <span className="text-sm font-semibold leading-snug">Game show na célula ou no culto</span>
            </Link>
          </div>
        </Container>
      </header>

      <Container className="py-6 sm:py-10">
        <h2 className="mb-3 font-titulo text-3xl tracking-wide sm:mb-4 sm:text-4xl">Escolha um jogo</h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {JOGOS_ADULTOS.map((j) => (
            <li key={j.slug}>
              <Link href={`/estudar/jogos/${j.slug}`} className={`flex h-full flex-col rounded-2xl bg-gradient-to-br ${j.cor} p-4 text-white shadow-md transition hover:-translate-y-1 sm:rounded-3xl sm:p-5`}>
                <span className="text-4xl" aria-hidden>
                  {j.emoji}
                </span>
                <span className="mt-2 font-titulo text-2xl leading-none tracking-wide sm:text-3xl">{j.titulo}</span>
                <span className="mt-1 line-clamp-3 text-xs text-white/80 sm:text-sm">{j.resumo}</span>
                <span className="mt-auto pt-3">
                  <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold">▶ Jogar</span>
                </span>
              </Link>
            </li>
          ))}
          <li>
            <a href="#memoria" className="flex h-full flex-col rounded-2xl bg-gradient-to-br from-fuchsia-700 to-purple-900 p-4 text-white shadow-md transition hover:-translate-y-1 sm:rounded-3xl sm:p-5">
              <span className="text-4xl" aria-hidden>
                🧠
              </span>
              <span className="mt-2 font-titulo text-2xl leading-none tracking-wide sm:text-3xl">Memória bíblica</span>
              <span className="mt-1 line-clamp-3 text-xs text-white/80 sm:text-sm">Vire as cartas, ache os pares e entre no ranking.</span>
              <span className="mt-auto pt-3">
                <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold">▶ Jogar</span>
              </span>
            </a>
          </li>
        </ul>
      </Container>

      <div id="memoria" className="scroll-mt-20" />
      <Container className="grid gap-6 pb-10 lg:grid-cols-[1fr_320px] lg:gap-10">
        <section>
          <h2 className="mb-4 font-titulo text-3xl tracking-wide sm:text-4xl">🧠 Memória bíblica</h2>
          <JogoMemoria logado={!!usuario} />
          {!usuario && (
            <p className="mt-3 text-sm text-apagado">
              <Link href="/entrar?voltar=/estudar/jogos" className="font-semibold underline underline-offset-4">
                Entre na sua conta
              </Link>{" "}
              para aparecer no ranking.
            </p>
          )}
        </section>
        <aside className="h-fit rounded-3xl bg-suave p-5 sm:p-6">
          <h2 className="font-titulo text-3xl tracking-wide">🏆 Ranking</h2>
          <ol className="mt-3 space-y-1.5">
            {(ranking ?? []).map((r, i) => (
              <li key={i} className={`flex items-center justify-between rounded-xl px-3 py-2 ${i < 3 ? "bg-fundo" : ""}`}>
                <span className="flex items-center gap-2">
                  <span className="w-6 text-center">{medalhas[i] ?? `${i + 1}.`}</span>
                  {r.apelido}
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
