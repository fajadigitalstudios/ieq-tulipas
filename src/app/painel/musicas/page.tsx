import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Container, Selo, Vazio } from "@/components/ui";
import { responderMusica } from "@/lib/acoes/musicas";
import { juntarPedidos } from "@/lib/musicas-pedidas";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Músicas pedidas" };

export default async function MusicasPedidas({ searchParams }: PageProps<"/painel/musicas">) {
  const db = await criarClienteServidor();
  const [{ data: pode }, { data: lista }, { erro }] = await Promise.all([db.rpc("cuida_do_louvor"), db.rpc("musicas_para_o_louvor"), searchParams]);
  if (!pode) redirect("/painel?sem_permissao=1");
  const grupos = juntarPedidos(lista ?? []);
  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <h1 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Músicas pedidas</h1>
      <p className="mt-2">As mais pedidas vêm primeiro. Quando tocar em “Vamos tocar”, quem pediu recebe um aviso. Cada pedido some sozinho depois de 3 meses.</p>
      {erro && <div className="mt-4"><Aviso tipo="erro">Não consegui salvar. Tente de novo.</Aviso></div>}
      <div className="mt-6 space-y-3">
        {!grupos.length && <Vazio>Nenhum pedido ainda. O botão para pedir fica na página “Hoje” e em Louvores.</Vazio>}
        {grupos.map((g) => {
          const ids = g.ids.map((id) => <input key={id} type="hidden" name="id" value={id} />);
          return (
            <section key={g.ids[0]} aria-label={g.titulo} className="rounded-3xl rounded-br-lg bg-suave p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="min-w-0 break-words text-lg font-bold">{g.titulo}</h2>
                {g.vaiTocar && <Selo cor="verde">vamos tocar</Selo>}
              </div>
              {!!g.artistas.length && <p className="break-words">{g.artistas.join(", ")}</p>}
              <p className="text-sm">{g.ids.length === 1 ? "1 pedido" : `${g.ids.length} pedidos`}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent([g.titulo, g.artistas[0]].filter(Boolean).join(" "))}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-full border-2 border-texto px-5 font-bold">
                  Ouvir no YouTube
                </a>
                {!g.vaiTocar && (
                  <form action={responderMusica}>
                    {ids}
                    <input type="hidden" name="tocar" value="1" />
                    <button className="min-h-12 rounded-full bg-texto px-5 font-bold text-fundo">Vamos tocar</button>
                  </form>
                )}
                <form action={responderMusica}>
                  {ids}
                  <BotaoConfirmar pergunta={`Tirar “${g.titulo}” da lista? Não dá para desfazer.`} className="min-h-12 px-2 font-semibold underline underline-offset-4">Tirar da lista</BotaoConfirmar>
                </form>
              </div>
            </section>
          );
        })}
      </div>
    </Container>
  );
}
