import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { CATEGORIAS_JOGO, JOGOS_ADULTOS } from "@/components/jogos-adultos/catalogo";

export const metadata: Metadata = { title: "Jogos bíblicos online e grátis", description: "Jogue de graça no celular ou no computador: Show do Milhão bíblico, quiz, memória, Arca de Noé, mahjong e Game Show ao vivo para o seu grupo." };
export const revalidate = 60;

export default async function Jogos() {
  const supabase = await criarClienteServidor();
  // O 1º lugar de cada jogo, para mostrar no cartão
  const [lideres, { data: quiz }] = await Promise.all([
    Promise.all(JOGOS_ADULTOS.map(async (j) => [j.chave, (await supabase.rpc("ranking_jogo", { p_jogo: j.chave, p_limite: 1 })).data?.[0] ?? null] as const)),
    supabase.from("quizzes").select("id, titulo").is("curso_id", null).order("semana", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const lider = new Map(lideres);

  return (
    <>
      <header className="rounded-b-[2.25rem] rounded-br-lg bg-roxo text-white">
        <Container className="pb-7 pt-3 sm:pb-12 sm:pt-6">
          <Link href="/estudar" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
            ‹ Estudar
          </Link>
          <h1 className="font-titulo text-6xl leading-[0.9] tracking-wide sm:text-8xl">Jogos bíblicos</h1>
          <p className="mt-2 max-w-xl font-medium">Fliperama, perguntas e desafios. Jogue, entre no ranking e chame a turma para o Game Show.</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link href="/estudar/jogos/game-show" className="group relative overflow-hidden rounded-[2.25rem] rounded-br-lg bg-amarelo p-5 text-zinc-900 transition active:scale-[0.98] sm:p-6">
              <span className="font-semibold">Ao vivo, em grupo</span>
              <span className="mt-1 block font-titulo text-5xl leading-none tracking-wide">Game Show</span>
              <span className="mt-2 block max-w-sm text-sm font-semibold">Pergunta no telão, cada um responde pelo celular. Para célula, culto de jovens e família.</span>
              <span className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-zinc-900 px-5 font-bold text-white">
                <Icone nome="play" className="h-4 w-4" /> Entrar ou apresentar
              </span>
              <Icone nome="trofeu" className="absolute -bottom-4 -right-4 h-36 w-36 opacity-20 transition group-hover:rotate-6" />
            </Link>
            <Link href="/estudar/jogos/show-do-milhao" className="group relative overflow-hidden rounded-[2.25rem] rounded-br-lg bg-azul p-5 transition active:scale-[0.98] sm:p-6">
              <span className="font-semibold">Novo</span>
              <span className="mt-1 block font-titulo text-5xl leading-none tracking-wide">Show do Milhão Bíblico</span>
              <span className="mt-2 block max-w-sm text-sm font-semibold">16 perguntas, ajudas e o prêmio máximo esperando por você.</span>
              <span className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-amarelo px-5 font-bold text-zinc-900">
                <Icone nome="play" className="h-4 w-4" /> Jogar
              </span>
            </Link>
          </div>
          <Link href="/estudar/jogos/karaoke" className="group relative mt-3 flex items-center gap-4 overflow-hidden rounded-[2.25rem] rounded-br-lg bg-vermelho p-5 transition active:scale-[0.98] sm:p-6">
            <Icone nome="danca" className="h-14 w-14 shrink-0 sm:h-20 sm:w-20" />
            <span>
              <span className="font-semibold">Novo</span>
              <span className="block font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Karaokê gospel</span>
              <span className="mt-1 block text-sm font-semibold">Escolha o estilo, suba no palco e cante com a letra na tela.</span>
            </span>
          </Link>
          {quiz && (
            <Link href={`/estudar/quiz/${quiz.id}`} className="mt-3 flex items-center gap-3 min-h-12 rounded-full bg-black/20 px-5 hover:bg-black/30">
              <Icone nome="estrela" className="h-5 w-5 text-amarelo" />
              <span>
                <strong>Desafio da semana:</strong> {quiz.titulo}
              </span>
            </Link>
          )}
        </Container>
      </header>

      {CATEGORIAS_JOGO.map(([cat, nome, texto], k) => (
        <section key={cat} className={k % 2 ? "faixa-degrade py-8 sm:py-10" : "py-8 sm:py-10"}>
          <Container>
            <h2 className="font-titulo text-4xl tracking-wide sm:text-5xl">{nome}</h2>
            <p className="mb-4 text-apagado">{texto}</p>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {JOGOS_ADULTOS.filter((j) => j.categoria === cat).map((j) => {
                const l = lider.get(j.chave);
                return (
                  <li key={j.slug}>
                    <Link href={`/estudar/jogos/${j.slug}`} className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-linear-to-br ${j.cor} p-4 text-white shadow-md transition hover:-translate-y-1 sm:rounded-3xl sm:p-5`}>
                      <Icone nome={j.icone} className="absolute -right-3 -top-3 h-24 w-24 opacity-15 transition group-hover:scale-110" />
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15">
                        <Icone nome={j.icone} className="h-6 w-6" />
                      </span>
                      <span className="mt-3 font-titulo text-2xl leading-none tracking-wide sm:text-3xl">{j.titulo}</span>
                      <span className="mt-1 line-clamp-3 text-xs text-white/80 sm:text-sm">{j.resumo}</span>
                      <span className="mt-auto pt-3">
                        {l ? (
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-white/90">
                            <Icone nome="trofeu" className="h-4 w-4 text-amarelo" /> <span className="truncate">{l.nome}</span> · {l.pontos.toLocaleString("pt-BR")}
                          </span>
                        ) : (
                          <span className="text-xs text-white/70">Seja o 1º do ranking</span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      ))}
    </>
  );
}
