import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TopoPainel } from "@/components/painel/topo";
import { Container, Selo, Vazio } from "@/components/ui";

export const metadata: Metadata = { title: "Histórico" };

const acoes: Record<string, [string, "verde" | "azul" | "vermelho" | "zinc"]> = {
  insert: ["criou", "verde"],
  update: ["alterou", "azul"],
  delete: ["apagou", "vermelho"],
  conceder_papel: ["deu acesso", "verde"],
  retirar_papel: ["tirou acesso", "vermelho"],
  criar_convite: ["convidou editor", "verde"],
  cancelar_convite: ["cancelou convite", "zinc"],
  convidar_para_grupo: ["criou convite do grupo", "verde"],
  entrar_no_grupo: ["entrou no grupo", "verde"],
  tirar_do_grupo: ["tirou do grupo", "vermelho"],
};

export default async function Historico() {
  const u = await usuarioAtual();
  if (!u?.eAdmin) redirect("/painel?sem_permissao=1");
  const supabase = await criarClienteServidor();
  const { data: linhas } = await supabase.from("auditoria").select("*").order("criado_em", { ascending: false }).limit(150);
  const ids = [...new Set((linhas ?? []).map((l) => l.ator).filter(Boolean))] as string[];
  const { data: perfis } = ids.length ? await supabase.from("perfis").select("id, nome, apelido").in("id", ids) : { data: [] };
  const nome = new Map((perfis ?? []).map((p) => [p.id, p.nome || p.apelido || "—"]));
  const fmt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo="Histórico" resumo="Quem mudou o quê no site, papéis e moderação. Últimas 150." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="areia" icone="relogio" />
      <div className="mt-6">
        {!linhas?.length ? (
          <Vazio>Nenhuma alteração registrada ainda.</Vazio>
        ) : (
          <ul className="divide-y divide-linha rounded-2xl border border-linha text-sm">
            {linhas.map((l) => {
              const [rotulo, cor] = acoes[l.acao] ?? [l.acao, "zinc"];
              return (
                <li key={l.id} className="flex flex-wrap items-center gap-2 p-3">
                  <span className="w-28 shrink-0 text-apagado">{fmt.format(new Date(l.criado_em))}</span>
                  <strong>{l.ator ? nome.get(l.ator) ?? "—" : "sistema"}</strong>
                  <Selo cor={cor}>{rotulo}</Selo>
                  <span>{l.entidade}</span>
                  {l.entidade_id && <span className="truncate font-mono text-xs text-apagado">{l.entidade_id}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Container>
  );
}
