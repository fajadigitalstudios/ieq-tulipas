"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { CATEGORIAS_NOTICIA, slugNoticia } from "@/lib/noticias";

function atualizar(slug?: string) {
  revalidatePath("/blog");
  revalidatePath("/painel/blog");
  revalidatePath("/");
  if (slug) revalidatePath(`/blog/${slug}`);
}

/** Salva a notícia. Editor do blog: rascunho ou "enviar para aprovação". Super admin/editor: pode publicar direto. */
export async function salvarNoticia(f: FormData) {
  const u = await usuarioAtual();
  if (!u?.eBlog) redirect("/painel?sem_permissao=1");
  const id = String(f.get("id") ?? "nova");
  const nova = id === "nova";
  const acao = String(f.get("acao") ?? "rascunho");
  const voltar = (q: string) => redirect(`/painel/blog/${nova ? "nova" : id}?${q}`);
  const titulo = String(f.get("titulo") ?? "").trim().slice(0, 180);
  const corpo = String(f.get("corpo") ?? "").trim().slice(0, 60000);
  if (!titulo) voltar("erro=Escreva%20o%20t%C3%ADtulo.");
  const cat = String(f.get("categoria") ?? "igreja");
  const db = await criarClienteServidor();

  let capa = String(f.get("capa_url") ?? "").trim() || null;
  const arquivo = f.get("capa");
  if (arquivo instanceof File && arquivo.size > 0) {
    if (arquivo.size > 8 * 1024 * 1024) voltar("erro=A%20foto%20passa%20de%208%20MB.");
    const ext = (arquivo.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const caminho = `noticias/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage.from("publico").upload(caminho, arquivo, { contentType: arquivo.type || undefined, cacheControl: "31536000" });
    if (error) voltar(`erro=${encodeURIComponent(`Foto: ${error.message}`)}`);
    capa = db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
  }

  const podePublicar = u.eEditor;
  const status = acao === "publicar" && podePublicar ? "publicado" : acao === "enviar" || (acao === "publicar" && !podePublicar) ? "pendente" : "rascunho";
  const dados = {
    titulo,
    linha_fina: String(f.get("linha_fina") ?? "").trim().slice(0, 300) || null,
    corpo,
    categoria: CATEGORIAS_NOTICIA.some(([c]) => c === cat) ? cat : "igreja",
    capa_url: capa,
    capa_credito: String(f.get("capa_credito") ?? "").trim().slice(0, 200) || null,
    autor_nome: String(f.get("autor_nome") ?? "").trim().slice(0, 120) || u.perfil?.nome || null,
    status,
    atualizado_em: new Date().toISOString(),
    ...(podePublicar ? { destaque: f.get("destaque") === "on" } : {}),
    ...(status === "publicado" ? { publicado_em: new Date().toISOString(), aprovado_por: u.id } : {}),
  };

  if (nova) {
    const slug = `${slugNoticia(titulo)}-${crypto.randomUUID().slice(0, 4)}`;
    const { data, error } = await db.from("noticias").insert({ ...dados, slug }).select("id").single();
    if (error || !data) voltar(`erro=${encodeURIComponent(error?.message ?? "Não foi possível salvar.")}`);
    atualizar(slug);
    redirect(`/painel/blog/${data!.id}?ok=${status}`);
  }
  // Quem já publicou mantém a data original de publicação
  const { data: antes } = await db.from("noticias").select("slug, publicado_em").eq("id", id).maybeSingle();
  const { error } = await db
    .from("noticias")
    .update(status === "publicado" && antes?.publicado_em ? { ...dados, publicado_em: antes.publicado_em } : dados)
    .eq("id", id);
  if (error) voltar(`erro=${encodeURIComponent(error.message)}`);
  atualizar(antes?.slug);
  voltar(`ok=${status}`);
}

/** Super admin (ou editor geral) aprova e publica, ou recusa com um motivo. */
export async function decidirNoticia(f: FormData) {
  const u = await usuarioAtual();
  if (!u?.eEditor) redirect("/painel?sem_permissao=1");
  const id = String(f.get("id"));
  const aprovar = f.get("aprovar") === "1";
  const db = await criarClienteServidor();
  const { data } = await db
    .from("noticias")
    .update(
      aprovar
        ? { status: "publicado", publicado_em: new Date().toISOString(), aprovado_por: u.id, motivo_recusa: null }
        : { status: "recusado", motivo_recusa: String(f.get("motivo") ?? "").trim().slice(0, 500) || null },
    )
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  atualizar(data?.slug);
  redirect(`/painel/blog?ok=${aprovar ? "publicado" : "recusado"}`);
}

export async function apagarNoticia(f: FormData) {
  const u = await usuarioAtual();
  if (!u?.eBlog) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  await db.from("noticias").delete().eq("id", String(f.get("id")));
  atualizar();
  redirect("/painel/blog?ok=apagado");
}
