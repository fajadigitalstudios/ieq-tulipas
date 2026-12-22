import { criarClienteServidor } from "@/lib/supabase/server";
import { JanelaNome } from "@/components/janela-nome";
import { nomeCompleto } from "@/lib/nome";
import { JanelaBoasVindas } from "@/components/janela-boas-vindas";

/** Primeiro exige o nome completo de quem entrou. Depois, no primeiro acesso depois do cadastro, mostra a mensagem de boas-vindas da família IEQ Tulipas. */
export async function BoasVindas() {
  const db = await criarClienteServidor();
  const { data } = await db.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;
  const { data: perfil } = await db.from("perfis").select("nome, apelido, boas_vindas_em").eq("id", id).maybeSingle();
  if (!perfil) return null;
  if (!nomeCompleto(perfil.nome)) return <JanelaNome nome={perfil.nome ?? ""} />;
  if (perfil.boas_vindas_em) return null;
  const nome = (perfil.apelido || perfil.nome || "").split(" ")[0];
  return <JanelaBoasVindas nome={nome} />;
}
