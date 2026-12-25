import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Karaoke } from "@/components/karaoke";

export const metadata: Metadata = { title: "Karaokê gospel online", description: "Karaokê gospel grátis: escolha o estilo, suba no palco e cante louvores com a letra na tela." };

export default async function PaginaKaraoke() {
  const db = await criarClienteServidor();
  const { data } = await db.from("karaoke_musicas").select("id, titulo, artista, estilo, youtube_id").eq("status", "publicado").order("ordem").limit(1000);
  return <Karaoke musicas={data ?? []} />;
}
