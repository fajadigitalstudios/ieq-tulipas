import { criarClienteServidor } from "@/lib/supabase/server";
import { JanelaBoasVindas } from "@/components/janela-boas-vindas";

/** No primeiro acesso depois do cadastro, mostra a mensagem de boas-vindas da família IEQ Tulipas. */
export async function BoasVindas() {
  const db = await criarClienteServidor();
  const { data } = await db.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;
  const { data: perfil } = await db.from("perfis").select("nome, apelido, boas_vindas_em").eq("id", id).maybeSingle();
  if (!perfil || perfil.boas_vindas_em) return null;
  const nome = (perfil.apelido || perfil.nome || "").split(" ")[0];
  return <JanelaBoasVindas nome={nome} />;
}
