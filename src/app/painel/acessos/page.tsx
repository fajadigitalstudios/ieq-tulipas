import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { DashboardAcessos } from "@/components/painel/dashboard-acessos";
import { TopoPainel } from "@/components/painel/topo";
import { ABAS, APARELHOS, PERIODOS, SECOES, type Aba, type AcessoCurso, type AcessoPagina, type AcessoVisita, type ResumoAcessos } from "@/lib/acessos";

export const metadata: Metadata = { title: "Dashboard" };

/** Só super admin: a página confere aqui e o banco confere de novo em painel_acessos(). */
export default async function Acessos({ searchParams }: PageProps<"/painel/acessos">) {
  const u = await usuarioAtual();
  if (!u?.eAdmin) redirect("/painel?sem_permissao=1");
  const sp = await searchParams;
  const dias = PERIODOS.some(([v]) => v === sp.dias) ? (sp.dias as string) : "7";
  const secao = typeof sp.secao === "string" && Object.hasOwn(SECOES, sp.secao) ? sp.secao : null;
  const aparelho = typeof sp.aparelho === "string" && Object.hasOwn(APARELHOS, sp.aparelho) ? sp.aparelho : null;
  const ver: Aba = ABAS.find(([id]) => id === sp.ver)?.[0] ?? "resumo";
  const curso = typeof sp.curso === "string" ? sp.curso : null;
  const supabase = await criarClienteServidor();
  const p = { p_dias: Number(dias), p_secao: secao ?? undefined, p_aparelho: aparelho ?? undefined };
  // Cada aba busca só o que mostra
  const { data, error } =
    ver === "cursos"
      ? await supabase.rpc("painel_cursos", { p_dias: p.p_dias, p_aparelho: p.p_aparelho })
      : ver === "paginas"
        ? await supabase.rpc("painel_paginas", p)
        : ver === "visitas"
          ? await supabase.rpc("painel_visitas", p)
          : await supabase.rpc("painel_acessos", p);

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo="Dashboard do site" resumo="Quantas pessoas entram, o que elas abrem e até onde vão." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="roxo" icone="ondas" />
      <div className="mt-6" />
      {error || !data ? <Aviso tipo="erro">Não deu para carregar os números agora. Tente de novo em instantes.</Aviso> : (
        <DashboardAcessos
          filtros={{ dias, secao, aparelho, ver, curso }}
          resumo={ver === "resumo" ? (data as unknown as ResumoAcessos) : undefined}
          cursos={ver === "cursos" ? (data as unknown as AcessoCurso[]) : undefined}
          paginas={ver === "paginas" ? (data as unknown as AcessoPagina[]) : undefined}
          visitas={ver === "visitas" ? (data as unknown as AcessoVisita[]) : undefined}
        />
      )}
    </Container>
  );
}
