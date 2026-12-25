import type { Metadata } from "next";
import Link from "@/components/link";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { EntrarNaSala } from "@/components/game-show/entrar";

export const metadata: Metadata = { title: "Quiz bíblico ao vivo para grupos · Game Show", description: "Quiz bíblico grátis para células, jovens e escola bíblica: a pergunta aparece no telão e todos respondem pelo celular." };

const PASSOS: [NomeIcone, string, string][] = [
  ["tela", "Quem apresenta abre a sala", "Num computador ou TV ligado ao projetor. Aparece um código de 4 letras e um QR Code."],
  ["celular", "Todo mundo entra pelo celular", "Lê o QR Code ou digita o código, escolhe um nome. Não precisa de conta."],
  ["trofeu", "Responda rápido e suba no placar", "Acertar vale 500, a rapidez vale até mais 500, e acertos seguidos dão bônus."],
];

export default async function GameShow({ searchParams }: PageProps<"/estudar/jogos/game-show">) {
  const { c } = await searchParams;
  const u = await usuarioAtual();
  return (
    <div className="min-h-dvh bg-linear-to-b from-zinc-950 via-violet-950 to-zinc-950 pb-16 text-white">
      <Container className="py-6 sm:py-10">
        <Link href="/estudar/jogos" className="text-sm font-semibold text-white/70 underline underline-offset-4">
          ← Todos os jogos
        </Link>
        <p className="mt-4 text-xs font-black uppercase tracking-[0.3em] text-amarelo">Ao vivo, em grupo</p>
        <h1 className="font-titulo text-6xl leading-none tracking-wide sm:text-8xl">Game Show</h1>
        <p className="mt-2 max-w-xl text-white/80">Um quiz bíblico ao vivo para a célula, o culto de jovens, a escola bíblica ou a família reunida.</p>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <section className="rounded-3xl bg-amarelo p-5 text-zinc-900 sm:p-7">
            <h2 className="font-titulo text-4xl tracking-wide">Vou jogar</h2>
            <p className="text-sm font-semibold">Digite o código que está no telão.</p>
            <EntrarNaSala codigoInicial={typeof c === "string" ? c : ""} />
          </section>
          <section className="rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 sm:p-7">
            <h2 className="font-titulo text-4xl tracking-wide">Vou apresentar</h2>
            <p className="text-sm text-white/80">Abra no computador ligado ao projetor ou na TV. Escolha perguntas prontas por tema, acrescente as suas ou crie um jogo inteiro seu.</p>
            {u ? (
              <Link href="/estudar/jogos/game-show/apresentar" className="mt-4 flex min-h-14 items-center justify-center gap-2 rounded-full bg-white text-lg font-black text-zinc-900">
                <Icone nome="tela" className="h-5 w-5" /> Criar uma sala
              </Link>
            ) : (
              <Link href="/entrar?voltar=/estudar/jogos/game-show/apresentar" className="mt-4 flex min-h-14 items-center justify-center rounded-full bg-white text-lg font-black text-zinc-900">
                Entrar na conta para apresentar
              </Link>
            )}
          </section>
        </div>

        <h2 className="mt-10 font-titulo text-3xl tracking-wide">Como funciona</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-3">
          {PASSOS.map(([icone, t, d], i) => (
            <li key={t} className="rounded-2xl bg-white/5 p-4">
              <span className="flex items-center gap-2 text-amarelo">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-amarelo font-black text-zinc-900">{i + 1}</span>
                <Icone nome={icone} className="h-5 w-5" />
              </span>
              <strong className="mt-2 block">{t}</strong>
              <span className="text-sm text-white/75">{d}</span>
            </li>
          ))}
        </ol>
      </Container>
    </div>
  );
}
