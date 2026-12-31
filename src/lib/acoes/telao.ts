"use server";

import { redirect } from "next/navigation";
import { enviarImagem } from "@/lib/enviar-imagem";
import { criarClienteServidor } from "@/lib/supabase/server";

const TELAO = "/painel/telao";
const t = (f: FormData, n: string) => String(f.get(n) ?? "").trim();

const apagarArquivo = (db: Awaited<ReturnType<typeof criarClienteServidor>>, imagem: string) => db.storage.from("publico").remove([`telao/${imagem.split("/").pop()}`]);

// Quem pode mexer em cada coisa é decidido pelo banco.
export async function porNoTelao(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.from("telao_itens").insert({ tipo: t(f, "tipo"), texto: t(f, "texto") });
  redirect(error ? `${TELAO}?erro=1` : TELAO);
}

export async function porFlyerNoTelao(f: FormData) {
  const arquivo = f.get("flyer");
  let erro = !(arquivo instanceof File && /^image\/(jpeg|png|webp|avif)$/.test(arquivo.type));
  if (!erro) {
    const db = await criarClienteServidor();
    try {
      const imagem = await enviarImagem("telao", arquivo as File);
      const { error } = await db.from("telao_itens").insert({ tipo: "flyer", texto: t(f, "texto"), imagem });
      if (error) await apagarArquivo(db, imagem);
      erro = !!error;
    } catch {
      erro = true;
    }
  }
  redirect(erro ? `${TELAO}?erro=flyer` : TELAO);
}

export async function mostrarNoTelao(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.from("telao_itens").update({ mostrar: true }).eq("id", t(f, "id"));
  redirect(error ? `${TELAO}?erro=1` : TELAO);
}

export async function editarNoTelao(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.from("telao_itens").update({ texto: t(f, "texto") }).eq("id", t(f, "id"));
  redirect(error ? `${TELAO}?erro=1` : TELAO);
}

export async function tirarDoTelao(f: FormData) {
  const db = await criarClienteServidor();
  const { data, error } = await db.from("telao_itens").delete().eq("id", t(f, "id")).select("imagem").maybeSingle();
  if (data?.imagem) await apagarArquivo(db, data.imagem);
  redirect(error ? `${TELAO}?erro=1` : TELAO);
}
