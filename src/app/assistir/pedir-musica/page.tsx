import type { Metadata } from "next";
import { Aviso } from "@/components/aviso";
import { Botao, Container, Selo, TopoPagina, botaoForm, campo } from "@/components/ui";
import { pedirMusica, tirarPedido } from "@/lib/acoes/musicas";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Pedir uma música", description: "Peça um louvor para a playlist Mais populares da IEQ Tulipas." };

const ERROS: Record<string, string> = {
  dados: "Escreva o nome da música.",
  limite: "Você já pediu 5 músicas nesta semana. Volte na semana que vem.",
};

export default async function PedirMusica({ searchParams }: PageProps<"/assistir/pedir-musica">) {
  const { ok, erro } = await searchParams;
  const u = await usuarioAtual();
  const db = await criarClienteServidor();
  const { data: minhas } = u ? await db.from("musicas_pedidas").select("id, titulo, artista, item_id").order("criado_em", { ascending: false }).limit(50) : { data: [] };
  return (
    <>
      <TopoPagina estreito cor="azul" icone="musica" titulo="Pedir uma música" resumo="Qual louvor não pode faltar na playlist Mais populares do site?" voltar={{ href: "/assistir/louvores", rotulo: "Playlists" }} />
      <Container className="max-w-xl py-8">
        {!u ? (
          <div className="rounded-3xl rounded-br-lg bg-suave p-5">
            <p>Entre na sua conta para pedir. Assim a gente avisa você quando a música entrar na playlist.</p>
            <Botao href="/entrar?voltar=/assistir/pedir-musica" className="mt-4 w-full">Entrar</Botao>
          </div>
        ) : (
          <>
            <form action={pedirMusica} className="space-y-5">
              {erro && <Aviso tipo="erro">{ERROS[String(erro)] ?? "Não consegui enviar agora. Tente de novo."}</Aviso>}
              {ok && <Aviso tipo="ok">Pedido enviado! Se a música já está na playlist, ela sobe. Se não está, a equipe do site procura e avisa você quando entrar.</Aviso>}
              <label className="block font-semibold">
                Nome da música
                <input name="titulo" required minLength={2} maxLength={100} autoComplete="off" className={`${campo} mt-1 font-normal`} />
              </label>
              <label className="block font-semibold">
                Quem canta (se souber)
                <input name="artista" maxLength={80} autoComplete="off" className={`${campo} mt-1 font-normal`} />
              </label>
              <button className={`${botaoForm} w-full`}>Pedir esta música</button>
              <p className="text-sm text-apagado">A equipe vê só a música, sem o seu nome.</p>
            </form>
            {!!minhas?.length && (
              <section aria-labelledby="meus" className="mt-10">
                <h2 id="meus" className="font-titulo text-3xl leading-none tracking-wide">O que eu pedi</h2>
                <ul className="mt-3 divide-y divide-linha">
                  {minhas.map((m) => (
                    <li key={m.id} className="flex items-center justify-between gap-3 py-2">
                      <span className="min-w-0 break-words">
                        <span className="font-bold">{m.titulo}</span>
                        {m.artista && <span className="block text-sm">{m.artista}</span>}
                      </span>
                      {m.item_id ? (
                        <span className="shrink-0"><Selo cor="verde">na playlist</Selo></span>
                      ) : (
                        <form action={tirarPedido}>
                          <input type="hidden" name="id" value={m.id} />
                          <button className="min-h-11 font-semibold underline underline-offset-4">Tirar<span className="sr-only"> {m.titulo}</span></button>
                        </form>
                      )}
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
