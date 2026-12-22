import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { moverItem, tirarItem } from "@/lib/acoes/playlists";
import { AdicionarLinks } from "@/components/painel/adicionar-links";
import { Icone } from "@/components/icone";
import { duracao } from "@/lib/tempo";

/** Os vídeos/músicas de uma playlist no painel: adicionar por link, mudar a ordem e tirar. */
export async function ItensPlaylist({ playlistId }: { playlistId: string }) {
  const db = await criarClienteServidor();
  const { data: itens } = await db.from("playlist_itens").select("id, titulo, artista, provedor, midia_id, duracao_seg").eq("playlist_id", playlistId).order("ordem").order("id");
  const lista = itens ?? [];
  const aqui = `/painel/conteudo/playlists/${playlistId}`;
  const botao = "flex h-10 w-10 items-center justify-center rounded-full border border-linha hover:bg-suave disabled:opacity-30";

  return (
    <section className="mt-6 space-y-4">
      <h2 className="font-titulo text-3xl tracking-wide">
        Vídeos e músicas <span className="text-apagado">({lista.length})</span>
      </h2>
      <AdicionarLinks playlistId={playlistId} />
      {!lista.length && <p className="rounded-2xl bg-suave p-4 text-sm">Esta playlist ainda está vazia.</p>}
      <ol className="divide-y divide-linha rounded-2xl border border-linha">
        {lista.map((m, i) => (
          <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-2 sm:flex-nowrap sm:p-3">
            <span className="w-6 text-center text-sm font-semibold text-apagado">{i + 1}</span>
            <span className="h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-suave">
              {m.provedor === "youtube" && m.midia_id && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`https://i.ytimg.com/vi/${m.midia_id}/mqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
              )}
            </span>
            <span className="min-w-0 flex-1 basis-[calc(100%-8rem)] sm:basis-auto">
              <Link href={`/painel/conteudo/musicas/${m.id}?voltar=${encodeURIComponent(aqui)}`} className="line-clamp-2 font-semibold leading-snug hover:underline">
                {m.titulo}
              </Link>
              <span className="block truncate text-xs text-apagado">
                {m.artista}
                {m.duracao_seg ? ` · ${duracao(m.duracao_seg)}` : ""}
              </span>
            </span>
            <div className="ml-auto flex gap-2">
            <form action={moverItem}>
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="dir" value="cima" />
              <button disabled={i === 0} aria-label={`Subir ${m.titulo}`} className={botao}>
                <Icone nome="seta" className="h-4 w-4 -rotate-90" />
              </button>
            </form>
            <form action={moverItem}>
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="dir" value="baixo" />
              <button disabled={i === lista.length - 1} aria-label={`Descer ${m.titulo}`} className={botao}>
                <Icone nome="seta" className="h-4 w-4 rotate-90" />
              </button>
            </form>
            <form action={tirarItem}>
              <input type="hidden" name="id" value={m.id} />
              <button aria-label={`Tirar ${m.titulo} da playlist`} className={`${botao} text-vermelho`}>
                <Icone nome="fechar" className="h-4 w-4" />
              </button>
            </form>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
