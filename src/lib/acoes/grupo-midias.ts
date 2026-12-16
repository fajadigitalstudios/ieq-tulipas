"use server";

import { revalidatePath } from "next/cache";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { codigoYoutube, dadosDoVideo } from "@/lib/youtube";
import { embedInstagram } from "@/lib/grupos";

export type ResultadoConteudo = { ok: number; erros: string[] } | null;

const MAX_ARQUIVO = 10 * 1024 * 1024;
const TIPOS_MATERIAL = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

/** Só o editor ou quem lidera este grupo. */
async function exigirCuidador(grupoId: string) {
  const u = await usuarioAtual();
  if (!u || !(u.eEditor || u.gruposLiderados.includes(grupoId))) throw new Error("Sua conta não cuida deste grupo.");
  const db = await criarClienteServidor();
  const { data: g } = await db.from("grupos").select("id, slug").eq("id", grupoId).maybeSingle();
  if (!g) throw new Error("Grupo não encontrado.");
  return { db, g };
}

function atualizar(g: { id: string; slug: string }) {
  revalidatePath(`/igreja/grupos/${g.slug}`);
  revalidatePath(`/painel/grupos/${g.id}`);
}

const linhasDe = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(/[\s,]+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 30);

/** Um formulário só para tudo: o campo "tipo" diz o que está chegando. */
export async function adicionarConteudo(_: ResultadoConteudo, formData: FormData): Promise<ResultadoConteudo> {
  try {
    const grupoId = String(formData.get("grupo_id") ?? "");
    const tipo = String(formData.get("tipo") ?? "");
    const { db, g } = await exigirCuidador(grupoId);
    const titulo = String(formData.get("titulo") ?? "").trim().slice(0, 200) || null;
    const erros: string[] = [];
    const linhas: { grupo_id: string; tipo: string; titulo: string | null; url: string | null; texto?: string | null }[] = [];

    if (tipo === "youtube") {
      for (const l of linhasDe(formData.get("links"))) {
        const id = codigoYoutube(l);
        if (!id) {
          erros.push(`Não é link do YouTube: ${l}`);
          continue;
        }
        const d = await dadosDoVideo(id);
        linhas.push({ grupo_id: g.id, tipo, titulo: d?.titulo ?? "Vídeo", url: id });
      }
    } else if (tipo === "instagram") {
      for (const l of linhasDe(formData.get("links"))) {
        if (!embedInstagram(l)) {
          erros.push(`Não é link de post do Instagram: ${l}`);
          continue;
        }
        linhas.push({ grupo_id: g.id, tipo, titulo, url: l.split("?")[0] });
      }
    } else if (tipo === "devocional") {
      const texto = String(formData.get("texto") ?? "").trim().slice(0, 8000);
      if (!titulo || !texto) return { ok: 0, erros: ["Escreva o título e o texto do devocional."] };
      linhas.push({ grupo_id: g.id, tipo, titulo, url: null, texto });
    } else if (tipo === "foto" || tipo === "material") {
      const arquivos = formData.getAll("arquivos").filter((f): f is File => f instanceof File && f.size > 0);
      for (const a of arquivos.slice(0, 12)) {
        const aceito = tipo === "foto" ? a.type.startsWith("image/") : TIPOS_MATERIAL.includes(a.type);
        if (!aceito || a.size > MAX_ARQUIVO) {
          erros.push(`${a.name}: ${tipo === "foto" ? "precisa ser imagem" : "use PDF ou imagem"} de até 10 MB.`);
          continue;
        }
        const ext = (a.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
        const caminho = `grupo_midias/${g.id}/${crypto.randomUUID()}.${ext}`;
        const { error } = await db.storage.from("publico").upload(caminho, a, { contentType: a.type, upsert: false, cacheControl: "31536000" });
        if (error) {
          erros.push(`${a.name}: ${error.message}`);
          continue;
        }
        const url = db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
        const nome = tipo === "material" ? titulo ?? a.name.replace(/\.[^.]+$/, "") : titulo;
        linhas.push({ grupo_id: g.id, tipo, titulo: nome, url });
      }
      const link = String(formData.get("link") ?? "").trim();
      if (tipo === "material" && link) {
        if (!/^https:\/\//.test(link)) erros.push("O link do material precisa começar com https://");
        else linhas.push({ grupo_id: g.id, tipo, titulo: titulo ?? "Material", url: link });
      }
    } else {
      return { ok: 0, erros: ["Tipo desconhecido."] };
    }

    if (!linhas.length) return { ok: 0, erros: erros.length ? erros : ["Nada para adicionar."] };
    const { error } = await db.from("grupo_midias").insert(linhas);
    if (error) return { ok: 0, erros: [error.message] };
    atualizar(g);
    return { ok: linhas.length, erros };
  } catch (e) {
    return { ok: 0, erros: [(e as Error).message] };
  }
}

export async function tirarConteudo(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const grupoId = String(formData.get("grupo_id") ?? "");
  const { db, g } = await exigirCuidador(grupoId);
  await db.from("grupo_midias").delete().eq("id", id).eq("grupo_id", g.id);
  atualizar(g);
}
