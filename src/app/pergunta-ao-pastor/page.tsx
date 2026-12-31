import type { Metadata } from "next";
import { Aviso } from "@/components/aviso";
import Link from "@/components/link";
import { Botao, Container, TopoPagina, botaoForm, campo } from "@/components/ui";
import { apagarMinhaPergunta, perguntar } from "@/lib/acoes/telao";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Pergunta para o pastor", description: "Ficou com uma dúvida sobre a mensagem do culto? Pergunte ao pastor da IEQ Tulipas." };

const ERROS: Record<string, string> = {
  dados: "Escreva a pergunta com até 400 letras.",
  limite: "Você já fez 5 perguntas hoje. Volte amanhã.",
};

export default async function PerguntaAoPastor({ searchParams }: PageProps<"/pergunta-ao-pastor">) {
  const { ok, erro } = await searchParams;
  const u = await usuarioAtual();
  const db = await criarClienteServidor();
  const { data: minhas } = u ? await db.from("perguntas_pastor").select("id, texto, resposta").order("criado_em", { ascending: false }).limit(50) : { data: [] };
  return (
    <>
      <TopoPagina estreito cor="roxo" icone="ola" titulo="Pergunta para o pastor" resumo="Ficou com uma dúvida sobre a mensagem? Pergunte aqui." voltar={{ href: "/hoje", rotulo: "Culto de hoje" }} />
      <Container className="max-w-xl py-8">
        {!u ? (
          <div className="rounded-3xl rounded-br-lg bg-suave p-5">
            <p>Entre na sua conta para perguntar. Assim a resposta chega até você.</p>
            <Botao href="/entrar?voltar=/pergunta-ao-pastor" className="mt-4 w-full">Entrar</Botao>
          </div>
        ) : (
          <>
            <form action={perguntar} className="space-y-5">
              {erro && <Aviso tipo="erro">{ERROS[String(erro)] ?? "Não consegui enviar agora. Tente de novo."}</Aviso>}
              {ok && <Aviso tipo="ok">Pergunta enviada! O pastor pode responder no culto ou por aqui.</Aviso>}
              <label className="block font-semibold">
                Sua pergunta
                <textarea name="texto" required minLength={5} maxLength={400} rows={4} className={`${campo} mt-1 font-normal`} />
              </label>
              <button className={`${botaoForm} w-full`}>Enviar pergunta</button>
              <p className="text-sm text-apagado">Os pastores e a equipe de Mídia veem a pergunta sem o seu nome. Ela pode aparecer no telão. Se o assunto for particular, use <Link href="/contato" className="font-semibold underline underline-offset-4">Falar com o pastor</Link>.</p>
            </form>
            {!!minhas?.length && (
              <section aria-labelledby="minhas" className="mt-10">
                <h2 id="minhas" className="font-titulo text-3xl leading-none tracking-wide">O que eu perguntei</h2>
                <ul className="mt-3 divide-y divide-linha">
                  {minhas.map((m) => (
                    <li key={m.id} className="py-3">
                      <p className="whitespace-pre-line break-words font-bold">{m.texto}</p>
                      {m.resposta ? <p className="mt-2 whitespace-pre-line break-words rounded-3xl rounded-br-lg bg-suave p-4"><span className="block text-sm font-semibold">Resposta do pastor</span>{m.resposta}</p> : <p className="text-sm">Esperando a resposta.</p>}
                      <form action={apagarMinhaPergunta}>
                        <input type="hidden" name="id" value={m.id} />
                        <button className="min-h-11 font-semibold underline underline-offset-4">Apagar<span className="sr-only"> {m.texto}</span></button>
                      </form>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </Container>
    </>
  );
}
