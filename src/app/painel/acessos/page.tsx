import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, Subtitulo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { DashboardAcessos } from "@/components/painel/dashboard-acessos";
import { APARELHOS, PERIODOS, SECOES, type ResumoAcessos } from "@/lib/acessos";

export const metadata: Metadata = { title: "Acessos do site" };

/** Só super admin: a página confere aqui e o banco confere de novo em painel_acessos(). */
export default async function Acessos({ searchParams }: PageProps<"/painel/acessos">) {
  const u = await usuarioAtual();
  if (!u?.eAdmin) redirect("/painel?sem_permissao=1");
  const sp = await searchParams;
  const dias = PERIODOS.some(([v]) => v === sp.dias) ? (sp.dias as string) : "7";
  const secao = typeof sp.secao === "string" && Object.hasOwn(SECOES, sp.secao) ? sp.secao : null;
  const aparelho = typeof sp.aparelho === "string" && Object.hasOwn(APARELHOS, sp.aparelho) ? sp.aparelho : null;
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.rpc("painel_acessos", { p_dias: Number(dias), p_secao: secao ?? undefined, p_aparelho: aparelho ?? undefined });

  return (
    <Container className="py-6 sm:py-10">
      <Subtitulo>Acessos do site</Subtitulo>
      <p className="mb-5 mt-1 text-apagado">Quantas pessoas entram e que partes do site elas mais abrem.</p>
      {error || !data ? <Aviso tipo="erro">Não deu para carregar os números agora. Tente de novo em instantes.</Aviso> : <DashboardAcessos r={data as unknown as ResumoAcessos} filtros={{ dias, secao, aparelho }} />}
    </Container>
  );
}
