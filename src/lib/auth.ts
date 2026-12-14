import { criarClienteServidor } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type Papel = Database["public"]["Enums"]["papel"];

/** Pessoa logada (ou null) com perfil e papéis. */
export async function usuarioAtual() {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;

  const [{ data: perfil }, { data: papeis }] = await Promise.all([
    supabase.from("perfis").select("id, nome, apelido, avatar_url, idioma").eq("id", id).maybeSingle(),
    supabase.from("papeis_usuarios").select("papel").eq("user_id", id),
  ]);

  const lista = (papeis ?? []).map((p) => p.papel);
  return {
    id,
    email: (data?.claims?.email as string | undefined) ?? null,
    perfil,
    papeis: lista,
    eEquipe: lista.length > 0,
    eAdmin: lista.includes("admin"),
  };
}

export type Usuario = NonNullable<Awaited<ReturnType<typeof usuarioAtual>>>;
