"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { PUBLICOS_MATERIAL } from "@/lib/material";

const MAX = 20 * 1024 * 1024;

/** Super admin adiciona um material de apoio (arquivo ou link) e escolhe quem vê. */
export async function adicionarMaterial(f: FormData) {
  const u = await usuarioAtual();
  if (!u?.eEditor) redirect("/painel?sem_permissao=1");
  const titulo = String(f.get("titulo") ?? "").trim().slice(0, 200);
  const descricao = String(f.get("descricao") ?? "").trim().slice(0, 1000) || null;
  const publico = f.getAll("publico").map(String).filter((p) => PUBLICOS_MATERIAL.some(([id]) => id === p));
  let url = String(f.get("link") ?? "").trim() || null;
  const voltar = (m: string) => redirect(`/painel/material?${m}`);
  if (!titulo) voltar("erro=Escreva%20o%20t%C3%ADtulo.");
  if (!publico.length) voltar("erro=Escolha%20quem%20pode%20ver.");
  if (url && !/^https:\/\//.test(url)) voltar("erro=O%20link%20precisa%20come%C3%A7ar%20com%20https%3A%2F%2F");

  const db = await criarClienteServidor();
  const arquivo = f.get("arquivo");
  if (arquivo instanceof File && arquivo.size > 0) {
    if (arquivo.size > MAX) voltar("erro=Arquivo%20maior%20que%2020%20MB.");
    const ext = (arquivo.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    // Nome sorteado: só quem recebe o link do painel encontra o arquivo
    const caminho = `materiais/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage.from("publico").upload(caminho, arquivo, { contentType: arquivo.type || undefined, upsert: false });
    if (error) voltar(`erro=${encodeURIComponent(error.message)}`);
    url = db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
  }
  if (!url) voltar("erro=Envie%20um%20arquivo%20ou%20cole%20um%20link.");

  const { error } = await db.from("materiais_apoio").insert({ titulo, descricao, url, publico });
  revalidatePath("/painel/material");
  voltar(error ? `erro=${encodeURIComponent(error.message)}` : "ok=1");
}

export async function tirarMaterial(f: FormData) {
  const u = await usuarioAtual();
  if (!u?.eEditor) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  await db.from("materiais_apoio").delete().eq("id", String(f.get("id")));
  revalidatePath("/painel/material");
}
