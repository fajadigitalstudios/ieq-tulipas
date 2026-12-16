"use server";

import { revalidatePath } from "next/cache";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";

const MAX_FOTOS = 60;
const PUBLICO = "/storage/v1/object/public/publico/";

async function exigirEquipeFotos() {
  const u = await usuarioAtual();
  if (!u || !(u.eEditor || u.eSecretaria)) throw new Error("Sua conta não pode mexer nos álbuns.");
  return criarClienteServidor();
}

const atualizar = (slug?: string | null) => {
  revalidatePath("/fotos");
  if (slug) revalidatePath(`/fotos/${slug}`);
};

/** Recebe fotos já diminuídas no aparelho e guarda no álbum. */
export async function enviarFotos(formData: FormData): Promise<{ ok: number; erro?: string }> {
  try {
    const db = await exigirEquipeFotos();
    const galeriaId = String(formData.get("galeria_id") ?? "");
    const { data: g } = await db.from("galerias").select("id, slug").eq("id", galeriaId).maybeSingle();
    if (!g) return { ok: 0, erro: "Álbum não encontrado." };

    const arquivos = formData.getAll("fotos").filter((f): f is File => f instanceof File && f.size > 0);
    const medidas = JSON.parse(String(formData.get("medidas") ?? "[]")) as [number, number][];
    const { count } = await db.from("galeria_fotos").select("id", { count: "exact", head: true }).eq("galeria_id", g.id);
    const ja = count ?? 0;
    if (ja + arquivos.length > MAX_FOTOS) return { ok: 0, erro: `Cada álbum aceita até ${MAX_FOTOS} fotos. Coloque o resto no link do álbum completo.` };

    let ok = 0;
    for (const [i, arquivo] of arquivos.entries()) {
      if (!arquivo.type.startsWith("image/") || arquivo.size > 5 * 1024 * 1024) continue;
      const ext = arquivo.type === "image/webp" ? "webp" : arquivo.type === "image/png" ? "png" : "jpg";
      const caminho = `galerias/${g.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await db.storage.from("publico").upload(caminho, arquivo, { contentType: arquivo.type, upsert: false, cacheControl: "31536000" });
      if (error) return { ok, erro: `Não foi possível enviar: ${error.message}` };
      const url = db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
      const [largura, altura] = medidas[i] ?? [null, null];
      const { error: e2 } = await db.from("galeria_fotos").insert({ galeria_id: g.id, url, largura: largura || null, altura: altura || null, ordem: ja + i });
      if (e2) return { ok, erro: e2.message };
      ok++;
    }
    atualizar(g.slug);
    revalidatePath(`/painel/conteudo/galerias/${g.id}`);
    return { ok };
  } catch (e) {
    return { ok: 0, erro: (e as Error).message };
  }
}

/** Tira uma foto do álbum (e o arquivo do armazenamento). */
export async function tirarFoto(formData: FormData) {
  const db = await exigirEquipeFotos();
  const id = String(formData.get("id") ?? "");
  const { data: f } = await db.from("galeria_fotos").select("id, url, galeria_id, galerias(slug, capa_url)").eq("id", id).maybeSingle();
  if (!f) return;
  await db.from("galeria_fotos").delete().eq("id", f.id);
  const caminho = f.url.split(PUBLICO)[1];
  if (caminho?.startsWith("galerias/")) await db.storage.from("publico").remove([caminho]);
  if (f.galerias?.capa_url === f.url) await db.from("galerias").update({ capa_url: null }).eq("id", f.galeria_id);
  atualizar(f.galerias?.slug);
  revalidatePath(`/painel/conteudo/galerias/${f.galeria_id}`);
}

/** Usa a foto como capa do álbum. */
export async function usarComoCapa(formData: FormData) {
  const db = await exigirEquipeFotos();
  const id = String(formData.get("id") ?? "");
  const { data: f } = await db.from("galeria_fotos").select("url, galeria_id, galerias(slug)").eq("id", id).maybeSingle();
  if (!f) return;
  await db.from("galerias").update({ capa_url: f.url }).eq("id", f.galeria_id);
  atualizar(f.galerias?.slug);
  revalidatePath(`/painel/conteudo/galerias/${f.galeria_id}`);
}
