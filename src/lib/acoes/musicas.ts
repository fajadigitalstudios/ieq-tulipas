"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { codigoYoutube, dadosDoVideo } from "@/lib/youtube";

const PAGINA = "/assistir/pedir-musica";
const PAINEL = "/painel/musicas";

function atualizar() {
  revalidatePath("/assistir/louvores");
  revalidatePath("/assistir/playlists/mais-populares");
}

export async function pedirMusica(f: FormData) {
  const titulo = String(f.get("titulo") ?? "").trim();
  const artista = String(f.get("artista") ?? "").trim();
  if (titulo.length < 2 || titulo.length > 100 || artista.length > 80) redirect(`${PAGINA}?erro=dados`);
  const db = await criarClienteServidor();
  const { error } = await db.rpc("pedir_musica", { p_titulo: titulo, p_artista: artista });
  atualizar();
  redirect(`${PAGINA}?${error ? `erro=${error.message.includes("limite_da_semana") ? "limite" : "envio"}` : "ok=1"}`);
}

export async function tirarPedido(f: FormData) {
  const db = await criarClienteServidor();
  await db.from("musicas_pedidas").delete().eq("id", String(f.get("id")));
  redirect(PAGINA);
}

/** A equipe cola o link do YouTube; o nome e o canal vêm sozinhos. */
export async function colocarNaPlaylist(f: FormData) {
  const video = codigoYoutube(String(f.get("link") ?? ""));
  if (!video) redirect(`${PAINEL}?erro=link`);
  const info = await dadosDoVideo(video);
  if (!info) redirect(`${PAINEL}?erro=video`);
  const db = await criarClienteServidor();
  const { error } = await db.rpc("colocar_na_playlist", { p_ids: f.getAll("id").map(String), p_video: video, p_titulo: info.titulo, p_artista: info.canal ?? "" });
  atualizar();
  redirect(`${PAINEL}?${error ? "erro=1" : "ok=1"}`);
}

export async function tirarMusicaPedida(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("tirar_pedidos_de_musica", { p_ids: f.getAll("id").map(String) });
  redirect(error ? `${PAINEL}?erro=1` : PAINEL);
}
