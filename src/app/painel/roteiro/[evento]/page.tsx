import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import Link from "@/components/link";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { EnviarLink } from "@/components/painel/enviar-link";
import { MontarRoteiro } from "@/components/painel/montar-roteiro";
import { Botao, Container } from "@/components/ui";
import { apagarRoteiro } from "@/lib/acoes/roteiro";
import { usuarioAtual } from "@/lib/auth";
import { siteUrl } from "@/lib/dados";
import { ROTEIRO_PADRAO, limparRoteiro, textoRoteiro } from "@/lib/roteiro";
import { criarClienteServidor } from "@/lib/supabase/server";
import { dataLonga, hora } from "@/lib/tempo";

export const metadata: Metadata = { title: "Roteiro do culto" };

export default async function Roteiro({ params, searchParams }: PageProps<"/painel/roteiro/[evento]">) {
  const [{ evento }, { salvo, mudar }, u] = await Promise.all([params, searchParams, usuarioAtual()]);
  if (!u?.eRoteiro) redirect("/painel?sem_permissao=1");
  if (!/^[0-9a-f-]{36}$/i.test(evento)) notFound();
  const db = await criarClienteServidor();
  const [{ data: e }, { data: r }] = await Promise.all([
    db.from("eventos").select("id, titulo, inicio").eq("id", evento).maybeSingle(),
    db.from("roteiros").select("itens, atualizado_em").eq("evento_id", evento).maybeSingle(),
  ]);
  if (!e) notFound();
  const itens = limparRoteiro(r?.itens);
  const quando = `${dataLonga(e.inicio)}, ${hora(e.inicio)}`;
  const editando = !r || mudar === "1";

  // Roteiro novo começa com a ordem do último, sem os nomes
  const { data: ultimo } = r ? { data: null } : await db.from("roteiros").select("itens").order("atualizado_em", { ascending: false }).limit(1).maybeSingle();
  const base = ultimo ? limparRoteiro(ultimo.itens).map((i) => i.oque) : ROTEIRO_PADRAO;

  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <Link href="/painel/roteiro" className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">‹ Todos os cultos</Link>
      <h1 className="mt-2 break-words font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{e.titulo}</h1>
      <p className="mt-2 first-letter:uppercase">{quando}</p>
      {salvo && !editando && <div className="mt-4"><Aviso tipo="ok">Roteiro salvo.</Aviso></div>}
      {editando ? (
        <MontarRoteiro evento={e.id} versao={r?.atualizado_em ?? ""} inicial={r ? itens : base.map((oque) => ({ oque, quem: "", obs: "" }))} />
      ) : (
        <>
          <ol className="mt-6 divide-y divide-linha">
            {itens.map((i, n) => (
              <li key={n} className="flex gap-4 py-4">
                <span className="w-9 shrink-0 font-titulo text-4xl leading-none">{n + 1}</span>
                <span className="min-w-0 break-words">
                  <span className="block text-xl font-bold leading-tight">{i.oque}</span>
                  {i.quem && <span className="block text-lg">{i.quem}</span>}
                  {i.obs && <span className="mt-1 block rounded-2xl bg-amarelo-claro px-3 py-2">{i.obs}</span>}
                </span>
              </li>
            ))}
          </ol>
          <EnviarLink url={`${siteUrl()}/painel/roteiro/${e.id}`} texto={textoRoteiro(e.titulo, quando, itens)} />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Botao href={`/painel/roteiro/${e.id}?mudar=1`} variante="contorno">Mudar o roteiro</Botao>
            <form action={apagarRoteiro}>
              <input type="hidden" name="evento" value={e.id} />
              <BotaoConfirmar pergunta="Apagar este roteiro? Não dá para desfazer." className="min-h-12 px-2 font-semibold underline underline-offset-4">Apagar</BotaoConfirmar>
            </form>
          </div>
        </>
      )}
    </Container>
  );
}
