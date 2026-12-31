"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/dados";
import { nomeCompleto } from "@/lib/nome";
import { caminhoInterno, destinoDepoisDeEntrar } from "@/lib/destino-login";

/** Data da versão dos termos e da política que a pessoa aceitou ao criar a conta. Mude junto com os textos. */
const VERSAO_TERMOS = "2026-12-31";

const texto = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);

export async function entrarComSenha(formData: FormData) {
  const voltar = caminhoInterno(texto(formData, "voltar"));
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email: texto(formData, "email"), password: String(formData.get("senha") ?? "") });
  if (error) redirect(`/entrar?erro=credenciais&voltar=${encodeURIComponent(voltar)}`);
  revalidatePath("/", "layout");
  redirect(destinoDepoisDeEntrar(voltar));
}

export async function entrarComGoogle(formData: FormData) {
  const voltar = caminhoInterno(texto(formData, "voltar"));
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl()}/auth/callback?voltar=${encodeURIComponent(voltar)}` },
  });
  if (error || !data.url) redirect("/entrar?erro=google");
  redirect(data.url);
}

export async function cadastrar(formData: FormData) {
  const supabase = await criarClienteServidor();
  const senha = String(formData.get("senha") ?? "");
  if (!nomeCompleto(texto(formData, "nome", 120))) redirect("/cadastro?erro=nome");
  if (senha.length < 8) redirect("/cadastro?erro=senha");
  if (formData.get("aceite") !== "sim") redirect("/cadastro?erro=aceite");
  const { error } = await supabase.auth.signUp({
    email: texto(formData, "email"),
    password: senha,
    options: { data: { nome: texto(formData, "nome", 120), aceite_termos: VERSAO_TERMOS, aceite_em: new Date().toISOString() }, emailRedirectTo: `${siteUrl()}/auth/confirm?next=/` },
  });
  if (error) redirect(`/cadastro?erro=${error.code === "user_already_exists" ? "existe" : error.code === "over_email_send_rate_limit" ? "espera" : "geral"}`);
  redirect("/cadastro?ok=1");
}

export async function esqueciSenha(formData: FormData) {
  const supabase = await criarClienteServidor();
  await supabase.auth.resetPasswordForEmail(texto(formData, "email"), { redirectTo: `${siteUrl()}/auth/confirm?next=/redefinir-senha` });
  // Mesma resposta exista ou não a conta
  redirect("/esqueci-senha?ok=1");
}

export async function redefinirSenha(formData: FormData) {
  const senha = String(formData.get("senha") ?? "");
  if (senha.length < 8) redirect("/redefinir-senha?erro=senha");
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) redirect("/redefinir-senha?erro=geral");
  redirect("/perfil?senha=ok");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/?saiu=1");
}

export async function salvarPerfil(formData: FormData) {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) redirect("/entrar");
  const nome = texto(formData, "nome", 120);
  if (!nomeCompleto(nome)) redirect("/perfil?erro=nome");
  await supabase
    .from("perfis")
    .update({ nome, apelido: texto(formData, "apelido", 40) || null })
    .eq("id", uid);
  revalidatePath("/", "layout");
  redirect("/perfil?salvo=1");
}

/** Aniversário sem o ano. Salvar é autorizar; tirar apaga do banco. */
export async function salvarAniversario(formData: FormData) {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) redirect("/entrar?voltar=/perfil");
  const tirar = formData.get("tirar") === "1";
  if (!tirar && formData.get("aceito") !== "on") redirect("/perfil?erro=aniversario#aniversario");
  const { error } = tirar
    ? await supabase.from("aniversarios").delete().eq("user_id", uid)
    : await supabase.from("aniversarios").upsert({ user_id: uid, dia: Number(formData.get("dia")), mes: Number(formData.get("mes")) });
  redirect(`/perfil?${error ? "erro=aniversario" : "salvo=1"}#aniversario`);
}

/** Quem entrou sem nome completo (pelo Google ou com conta antiga) completa aqui antes de seguir. */
export async function completarNome(formData: FormData) {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  const nome = texto(formData, "nome", 120);
  if (!uid || !nomeCompleto(nome)) return;
  await supabase.from("perfis").update({ nome }).eq("id", uid);
  revalidatePath("/", "layout");
}
