"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { RAMOS, limparWhats } from "@/lib/empresas";

const ehId = (v: string) => /^[0-9a-f-]{36}$/i.test(v);
const texto = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max) || null;

function atualizar() {
  revalidatePath("/igreja/empresarios");
  revalidatePath("/igreja/empresarios/meu");
  revalidatePath("/painel/empresarios");
  revalidatePath("/painel");
}

/** O empresário cadastra ou edita o próprio negócio. Sempre volta para aprovação da igreja. */
export async function salvarEmpresa(formData: FormData) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/igreja/empresarios/meu");
  const id = String(formData.get("id") ?? "");
  const volta = `/igreja/empresarios/meu${id ? `?editar=${id}` : "?novo=1"}`;
  const falha = (m: string): never => redirect(`${volta}&erro=${encodeURIComponent(m)}`);

  const nome = texto(formData, "nome", 80);
  const ramo = String(formData.get("ramo") ?? "");
  if (!nome || nome.length < 2) falha("Escreva o nome do negócio.");
  if (!RAMOS[ramo]) falha("Escolha o ramo.");
  if (formData.get("autorizo") !== "on") falha("Marque a autorização para publicar os dados.");
  const whatsapp = limparWhats(String(formData.get("whatsapp") ?? ""));
  if (whatsapp && !/^[0-9]{10,13}$/.test(whatsapp)) falha("WhatsApp inválido. Use DDD + número.");
  let site = texto(formData, "site", 200);
  if (site && !/^https?:\/\//.test(site)) site = `https://${site}`;

  const db = await criarClienteServidor();
  let logo_url: string | undefined;
  const logo = formData.get("logo");
  if (logo instanceof File && logo.size > 0) {
    if (!logo.type.startsWith("image/") || logo.size > 5 * 1024 * 1024) falha("A logo precisa ser uma imagem de até 5 MB.");
    const ext = (logo.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const caminho = `empresas/${u.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage.from("publico").upload(caminho, logo, { contentType: logo.type, upsert: false, cacheControl: "31536000" });
    if (error) falha(`Não foi possível enviar a logo: ${error.message}`);
    logo_url = db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
  }

  const dados = {
    nome: nome!,
    ramo,
    descricao: texto(formData, "descricao", 600),
    bairro: texto(formData, "bairro", 80),
    cidade: texto(formData, "cidade", 80) ?? "Jundiaí",
    whatsapp,
    instagram: texto(formData, "instagram", 200),
    site,
    autorizo: true,
    status: "pendente",
    ...(logo_url ? { logo_url } : {}),
  };

  if (id) {
    if (!ehId(id)) falha("Cadastro não encontrado.");
    const { error, count } = await db.from("empresas").update(dados, { count: "exact" }).eq("id", id).eq("user_id", u.id);
    if (error || !count) falha("Não foi possível salvar.");
  } else {
    const { error } = await db.from("empresas").insert(dados);
    if (error) falha(error.message.includes("até 3") ? error.message : "Não foi possível cadastrar. Confira os campos.");
  }
  atualizar();
  redirect("/igreja/empresarios/meu?ok=1");
}

/** O empresário esconde, mostra de novo (volta para aprovação) ou apaga o próprio cadastro. */
export async function mudarMinhaEmpresa(formData: FormData) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/igreja/empresarios/meu");
  const id = String(formData.get("id") ?? "");
  const acao = String(formData.get("acao") ?? "");
  if (!ehId(id)) redirect("/igreja/empresarios/meu");
  const db = await criarClienteServidor();
  if (acao === "apagar") await db.from("empresas").delete().eq("id", id).eq("user_id", u.id);
  else await db.from("empresas").update({ status: acao === "esconder" ? "oculto" : "pendente" }).eq("id", id).eq("user_id", u.id);
  atualizar();
  redirect("/igreja/empresarios/meu");
}

/** Administração: aprovar, recusar, esconder, dar ou tirar o selo e o destaque. */
export async function administrarEmpresa(formData: FormData) {
  const u = await usuarioAtual();
  if (!u || !(u.eEditor || u.eSecretaria)) redirect("/painel?sem_permissao=1");
  const id = String(formData.get("id") ?? "");
  const campo = String(formData.get("campo") ?? "");
  const valor = String(formData.get("valor") ?? "");
  const volta = String(formData.get("volta") ?? "/painel/empresarios");
  if (!ehId(id)) redirect(volta);
  const db = await criarClienteServidor();
  if (campo === "status" && ["publicado", "recusado", "oculto", "pendente"].includes(valor)) await db.from("empresas").update({ status: valor }).eq("id", id);
  else if (campo === "selo") await db.from("empresas").update({ selo_comunidade: valor === "1" }).eq("id", id);
  else if (campo === "destaque") await db.from("empresas").update({ destaque: valor === "1" }).eq("id", id);
  atualizar();
  redirect(volta.startsWith("/painel/empresarios") ? volta : "/painel/empresarios");
}
