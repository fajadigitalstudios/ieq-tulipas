import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { BaixarTelas } from "@/components/painel/baixar-telas";
import { Telao } from "@/components/painel/telao";
import { Container, Selo, Vazio, botaoForm, campo } from "@/components/ui";
import { responderPergunta, tirarPergunta } from "@/lib/acoes/telao";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TopoPainel } from "@/components/painel/topo";
import { dataCurta, hora } from "@/lib/tempo";

export const metadata: Metadata = { title: "Perguntas para o pastor" };

export default async function Perguntas({ searchParams }: PageProps<"/painel/perguntas">) {
  const u = await usuarioAtual();
  if (!u?.ePerguntas) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const [{ data: lista }, { ok, erro }] = await Promise.all([db.rpc("perguntas_para_o_pastor"), searchParams]);
  return (
    <Container className="max-w-3xl py-6 sm:py-10 sm:py-10">
      <TopoPainel titulo="Perguntas para o pastor" resumo={<>{u.eAdmin ? "Mostre no telão para responder no culto, ou escreva a resposta: só quem perguntou lê." : "Mostre no telão a que o pastor escolher. Quem responde por escrito são os pastores."} Ninguém vê o nome de quem perguntou.</>} voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="vermelho" icone="ola" />
      {ok && <div className="mt-4"><Aviso tipo="ok">Resposta enviada. A pessoa recebeu um aviso.</Aviso></div>}
      {erro && <div className="mt-4"><Aviso tipo="erro">Não consegui salvar. Tente de novo.</Aviso></div>}
      <div className="mt-6 space-y-3">
        {!lista?.length && <Vazio>Nenhuma pergunta por enquanto.</Vazio>}
        {lista?.map((p) => (
          <section key={p.id} aria-label={p.texto} className="rounded-3xl rounded-br-lg bg-suave p-5">
            <p className="flex flex-wrap items-center gap-2 text-sm">{dataCurta(p.criado_em)}, {hora(p.criado_em)} {p.respondida && <Selo cor="verde">respondida</Selo>}</p>
            <h2 className="mt-1 whitespace-pre-line break-words text-lg font-bold">{p.texto}</h2>
            {p.resposta && <p className="mt-2 whitespace-pre-line break-words">{p.resposta}</p>}
            {u.eAdmin && !p.respondida && (
              <form action={responderPergunta} className="mt-3">
                <input type="hidden" name="id" value={p.id} />
                <label className="text-sm font-semibold">
                  Resposta
                  <textarea name="resposta" required minLength={2} maxLength={2000} rows={3} className={`${campo} mt-1 font-normal`} />
                </label>
                <button className={`${botaoForm} mt-3`}>Enviar resposta</button>
              </form>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Telao rotulo="Mostrar no telão" telas={[{ alto: "Pergunta para o pastor", linhas: [p.texto] }]} />
              <BaixarTelas nome="Pergunta" telas={[{ alto: "Pergunta para o pastor", linhas: [p.texto] }]} />
              {(u.eAdmin || !p.respondida) && (
                <form action={tirarPergunta}>
                  <input type="hidden" name="id" value={p.id} />
                  <BotaoConfirmar pergunta="Apagar esta pergunta? Não dá para desfazer." className="min-h-12 font-semibold underline underline-offset-4">Apagar</BotaoConfirmar>
                </form>
              )}
            </div>
          </section>
        ))}
      </div>
    </Container>
  );
}
