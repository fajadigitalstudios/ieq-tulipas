"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/dados";
import { destinoDepoisDeEntrar } from "@/lib/destino-login";

const texto = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);

/** Só aceita voltar para caminhos internos. */
function destinoSeguro(v: string) {
  return v.startsWith("/") && !v.startsWith("//") ? v : "/";
}

export async function entrarComSenha(formData: FormData) {
  const voltar = destinoSeguro(texto(formData, "voltar"));
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email: texto(formData, "email"), password: String(formData.get("senha") ?? "") });
  if (error) redirect(`/entrar?erro=credenciais&voltar=${encodeURIComponent(voltar)}`);
  revalidatePath("/", "layout");
  redirect(destinoDepoisDeEntrar(voltar));
}

export async function entrarComGoogle(formData: FormData) {
  const voltar = destinoSeguro(texto(formData, "voltar"));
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
  if (senha.length < 8) redirect("/cadastro?erro=senha");
  const { error } = await supabase.auth.signUp({
    email: texto(formData, "email"),
    password: senha,
    options: { data: { nome: texto(formData, "nome", 120) }, emailRedirectTo: `${siteUrl()}/auth/confirm?next=/` },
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
  await supabase
    .from("perfis")
    .update({ nome: texto(formData, "nome", 120) || null, apelido: texto(formData, "apelido", 40) || null })
    .eq("id", uid);
  revalidatePath("/", "layout");
  redirect("/perfil?salvo=1");
}
