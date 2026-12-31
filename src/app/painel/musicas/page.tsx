import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import Link from "@/components/link";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Container, Vazio, botaoForm, campo } from "@/components/ui";
import { colocarNaPlaylist, tirarMusicaPedida } from "@/lib/acoes/musicas";
import { usuarioAtual } from "@/lib/auth";
import { juntarPedidos } from "@/lib/musicas-pedidas";
import { TopoPainel } from "@/components/painel/topo";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Músicas pedidas" };

const ERROS: Record<string, string> = {
  link: "Não reconheci o link. No YouTube, toque em Compartilhar e em Copiar link.",
  video: "Esse vídeo não abre fora do YouTube. Escolha outro da mesma música.",
};

export default async function MusicasPedidas({ searchParams }: PageProps<"/painel/musicas">) {
  const u = await usuarioAtual();
  if (!u?.eEditor) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const [{ data: lista }, { ok, erro }] = await Promise.all([db.rpc("musicas_a_colocar"), searchParams]);
  const grupos = juntarPedidos(lista ?? []);
  return (
    <Container className="max-w-3xl py-6 sm:py-10 sm:py-10">
      <TopoPainel titulo="Músicas pedidas" resumo="Ache a música, cole o link e ela entra na playlist." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="azul" icone="musica" />
      <p className="mt-4">
        Ache a música no YouTube, copie o link e cole aqui. Ela entra na playlist <Link href="/assistir/playlists/mais-populares" className="font-bold underline underline-offset-4">Mais populares</Link>, e quem pediu recebe um aviso. Quanto mais pedidos, mais alto ela fica.
      </p>
      {erro && <div className="mt-4"><Aviso tipo="erro">{ERROS[String(erro)] ?? "Não consegui salvar. Tente de novo."}</Aviso></div>}
      {ok && <div className="mt-4"><Aviso tipo="ok">Pronto, a música está na playlist.</Aviso></div>}
      <div className="mt-6 space-y-3">
        {!grupos.length && <Vazio>Nenhum pedido esperando.</Vazio>}
        {grupos.map((g) => {
          const ids = g.ids.map((id) => <input key={id} type="hidden" name="id" value={id} />);
          return (
            <section key={g.ids[0]} aria-label={g.titulo} className="rounded-3xl rounded-br-lg bg-suave p-5">
              <h2 className="break-words text-lg font-bold">{g.titulo}</h2>
              {!!g.artistas.length && <p className="break-words">{g.artistas.join(", ")}</p>}
              <p className="text-sm">{g.ids.length === 1 ? "1 pedido" : `${g.ids.length} pedidos`}</p>
              <form action={colocarNaPlaylist} className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                {ids}
                <label className="text-sm font-semibold">
                  Link do YouTube
                  <input name="link" required inputMode="url" autoCapitalize="none" spellCheck={false} autoComplete="off" className={`${campo} mt-1 font-normal`} />
                </label>
                <button className={botaoForm}>Colocar na playlist</button>
              </form>
              <div className="mt-2 flex flex-wrap items-center gap-x-5">
                <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent([g.titulo, g.artistas[0]].filter(Boolean).join(" "))}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center font-semibold underline underline-offset-4">
                  Procurar no YouTube
                </a>
                <form action={tirarMusicaPedida}>
                  {ids}
                  <BotaoConfirmar pergunta={`Tirar “${g.titulo}” dos pedidos? Não dá para desfazer.`} className="min-h-12 font-semibold underline underline-offset-4">Tirar da lista</BotaoConfirmar>
                </form>
              </div>
            </section>
          );
        })}
      </div>
    </Container>
  );
}
