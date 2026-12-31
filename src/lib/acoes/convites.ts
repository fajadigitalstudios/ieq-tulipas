"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Cria o convite de editor. O banco confere se quem pede é super admin e registra no histórico. */
export async function criarConvite(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("criar_convite", { p_nome: String(f.get("nome") ?? "") });
  revalidatePath("/painel/pessoas");
  redirect(`/painel/pessoas?${error ? `erro=${encodeURIComponent(error.message)}` : "convite=1"}#convites`);
}

export async function cancelarConvite(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("cancelar_convite", { p_id: String(f.get("id") ?? "") });
  revalidatePath("/painel/pessoas");
  redirect(`/painel/pessoas?${error ? `erro=${encodeURIComponent(error.message)}` : "convite=0"}#convites`);
}

/** A pessoa convidada aceita com a própria conta. */
export async function aceitarConvite(f: FormData) {
  const token = String(f.get("token") ?? "");
  if (!/^[0-9a-f]{64}$/.test(token)) redirect("/");
  const db = await criarClienteServidor();
  const { data, error } = await db.rpc("aceitar_convite", { p_token: token });
  if (error) redirect(`/convite/${token}?erro=1`);
  if (data === "ok") {
    revalidatePath("/", "layout");
    redirect("/painel?editor=1");
  }
  redirect(`/convite/${token}${data === "ja_tem" ? "?ja=1" : ""}`);
}

const voltarParaEscala = (grupo: string, erro?: { message: string; code: string } | null) =>
  redirect(`/painel/escalas?grupo=${encodeURIComponent(grupo)}${erro ? `&falha=${encodeURIComponent(["42501", "P0001"].includes(erro.code) ? erro.message : "Não deu certo. Tente de novo.")}` : ""}#pessoas`);

/** Líder ou vice cria o link do grupo. O link anterior para de funcionar. */
export async function criarConviteGrupo(f: FormData) {
  const grupo = String(f.get("grupo") ?? "");
  const db = await criarClienteServidor();
  const { error } = await db.rpc("convite_do_grupo", { p_grupo: grupo, p_novo: true });
  if (f.get("volta") === "telao") {
    // Sem isto a tela continua mostrando "Criar o link": só o # do endereço muda
    revalidatePath("/painel/telao");
    redirect(`/painel/telao${error ? "?erro=1" : ""}#equipe`);
  }
  voltarParaEscala(grupo, error);
}

export async function tirarDoGrupo(f: FormData) {
  const grupo = String(f.get("grupo") ?? "");
  const db = await criarClienteServidor();
  const { error } = await db.rpc("tirar_do_grupo", { p_grupo: grupo, p_pessoa: String(f.get("pessoa") ?? "") });
  voltarParaEscala(grupo, error);
}

/** A pessoa entra no grupo com a própria conta. */
export async function entrarNoGrupo(f: FormData) {
  const token = String(f.get("token") ?? "");
  if (!/^[0-9a-f]{64}$/.test(token)) redirect("/");
  const db = await criarClienteServidor();
  const { error } = await db.rpc("aceitar_convite_grupo", { p_token: token });
  revalidatePath("/", "layout");
  redirect(`/convite/grupo/${token}${error ? "?erro=1" : ""}`);
}

/** Líder ou vice aceita (ou não) quem disse que é do grupo. */
export async function responderPedido(f: FormData) {
  const grupo = String(f.get("grupo") ?? "");
  const db = await criarClienteServidor();
  const { error } = await db.rpc("responder_pedido_grupo", { p_grupo: grupo, p_pessoa: String(f.get("pessoa") ?? ""), p_aceitar: f.get("aceitar") === "1" });
  voltarParaEscala(grupo, error);
}

/** A pessoa diz que é do grupo (o líder confirma) ou sai dele. */
export async function mudarMeuGrupo(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc(f.get("sair") ? "sair_do_grupo" : "pedir_grupo", { p_grupo: String(f.get("grupo") ?? "") });
  revalidatePath("/perfil/grupos");
  redirect(`/perfil/grupos${error ? "?erro=1" : ""}`);
}
