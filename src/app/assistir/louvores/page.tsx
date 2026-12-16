import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container, TopoPagina, Vazio } from "@/components/ui";
import { BotaoTocar } from "@/components/player";
import { IconePlay } from "@/components/icones";
import { duracao } from "@/lib/tempo";

export const metadata: Metadata = { title: "Louvores" };

export default async function Louvores() {
  const supabase = await criarClienteServidor();
  const { data: playlists } = await supabase.from("playlists").select("*, playlist_itens(*)").order("ordem");

  return (
    <>
      <AvisoDemo mostrar={(playlists ?? []).some((p) => p.demo)} texto="As músicas entram quando a igreja escolher as playlists." />
      <TopoPagina titulo="Louvores" resumo="Playlists para ouvir enquanto navega pelo app." voltar={{ href: "/assistir", rotulo: "Assistir" }} />
      <Container className="space-y-5 py-6 sm:space-y-8 sm:py-10">
        {!playlists?.length && <Vazio>Nenhuma playlist ainda.</Vazio>}
        {playlists?.map((pl) => (
          <section key={pl.id} className="rounded-3xl border border-linha p-4 sm:p-6">
            <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">{pl.titulo}</h2>
            <p className="text-apagado">{pl.descricao}</p>
            {pl.playlist_itens.length ? (
              <ol className="mt-4 divide-y divide-linha">
                {pl.playlist_itens
                  .sort((a, b) => a.ordem - b.ordem)
                  .map((m) => (
                    <li key={m.id} className="flex items-center gap-3 py-3">
                      <BotaoTocar
                        midia={{ titulo: m.titulo, subtitulo: m.artista ?? undefined, provedor: m.provedor as "youtube" | "spotify" | "url", id: m.midia_id, url: m.url }}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-texto text-fundo"
                      >
                        <IconePlay className="h-4 w-4" />
                        <span className="sr-only">Tocar {m.titulo}</span>
                      </BotaoTocar>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{m.titulo}</span>
                        <span className="block truncate text-sm text-apagado">{m.artista}</span>
                      </span>
                      <span className="text-sm text-apagado">{duracao(m.duracao_seg)}</span>
                    </li>
                  ))}
              </ol>
            ) : (
              <p className="mt-4 text-sm text-apagado">Músicas em breve.</p>
            )}
          </section>
        ))}
      </Container>
    </>
  );
}
