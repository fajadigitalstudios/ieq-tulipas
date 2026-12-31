"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

const PAGINA = "/assistir/pedir-musica";

export async function pedirMusica(f: FormData) {
  const titulo = String(f.get("titulo") ?? "").trim();
  const artista = String(f.get("artista") ?? "").trim();
  if (titulo.length < 2 || titulo.length > 100 || artista.length > 80) redirect(`${PAGINA}?erro=dados`);
  const db = await criarClienteServidor();
  const { error } = await db.rpc("pedir_musica", { p_titulo: titulo, p_artista: artista });
  redirect(`${PAGINA}?${error ? `erro=${error.message.includes("limite_da_semana") ? "limite" : "envio"}` : "ok=1"}`);
}

export async function tirarPedido(f: FormData) {
  const db = await criarClienteServidor();
  await db.from("musicas_pedidas").delete().eq("id", String(f.get("id")));
  redirect(PAGINA);
}

export async function responderMusica(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("responder_musicas", { p_ids: f.getAll("id").map(String), p_tocar: f.get("tocar") === "1" });
  if (error) redirect("/painel/musicas?erro=1");
  revalidatePath("/painel/musicas");
}
