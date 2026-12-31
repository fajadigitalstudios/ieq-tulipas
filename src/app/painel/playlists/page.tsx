import type { Metadata } from "next";
import Link from "@/components/link";
import { exigirEditor } from "@/lib/painel";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { SubirPlaylist } from "@/components/painel/subir-playlist";
import { TopoPainel } from "@/components/painel/topo";
import { ListaRegistros } from "@/components/painel/lista-registros";

export const metadata: Metadata = { title: "Subir playlist" };
/** Ler uma playlist grande do YouTube pode levar alguns segundos. */
export const maxDuration = 60;

const ONDE: Record<string, string> = { louvor: "Louvor", videos: "Vídeos", kids: "Área Kids" };

export default async function PainelPlaylists({ searchParams }: PageProps<"/painel/playlists">) {
  await exigirEditor();
  const sp = await searchParams;
  const db = await criarClienteServidor();
  const { data } = await db.from("playlists").select("id, slug, titulo, area, icone, capa_url, status, playlist_itens(midia_id, provedor, ordem)").order("ordem");
  const todas = data ?? [];
  const nova = todas.find((p) => p.id === sp.nova);
  const n = Number(sp.n) || 0;

  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <TopoPainel titulo="Subir playlist" resumo="Cole o link, escolha a foto e publique. As músicas entram sozinhas." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="azul" icone="musica" />
      {nova && (
        <div className="mt-4">
          <Aviso tipo="ok">
            <strong>{nova.titulo}</strong> já está no site{n > 0 ? `, com ${n} ${n === 1 ? "vídeo" : "vídeos"}` : ""}.{" "}
            <Link href={nova.area === "kids" ? (nova.icone === "tela" ? "/kids/desenhos" : "/kids/musicas") : `/assistir/playlists/${nova.slug}`} className="font-semibold underline underline-offset-4">
              Ver no site
            </Link>
          </Aviso>
          {sp.parcial && <p className="mt-2 text-sm text-apagado">Se a playlist tiver mais vídeos no YouTube, entraram só os primeiros. Para colocar os outros, abra a playlist na lista abaixo e cole os links.</p>}
        </div>
      )}
      <div className="mt-5">
        <SubirPlaylist key={nova?.id ?? "nova"} />
      </div>
      <h2 className="mb-1 mt-10 font-titulo text-3xl tracking-wide">Playlists que já existem</h2>
      <p className="mb-3 text-sm text-apagado">Toque para trocar a foto ou o nome, mudar a ordem, tirar ou colocar músicas.</p>
      <ListaRegistros
        comImagem
        itens={todas.map((p) => {
          const v = [...p.playlist_itens].sort((a, b) => a.ordem - b.ordem).find((i) => i.provedor === "youtube" && i.midia_id);
          const qtd = p.playlist_itens.length;
          return {
            id: p.id,
            href: `/painel/conteudo/playlists/${p.id}?voltar=${encodeURIComponent("/painel/playlists")}`,
            titulo: p.titulo,
            detalhe: `${ONDE[p.area] ?? p.area} · ${qtd === 1 && p.playlist_itens[0].provedor === "spotify" ? "Spotify" : qtd ? `${qtd} ${qtd === 1 ? "item" : "itens"}` : "vazia, não aparece no site"}`,
            imagem: p.capa_url ?? (v ? `https://i.ytimg.com/vi/${v.midia_id}/mqdefault.jpg` : null),
            situacao: p.status,
          };
        })}
      />
    </Container>
  );
}
