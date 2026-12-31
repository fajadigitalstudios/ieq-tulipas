import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { TopoPainel } from "@/components/painel/topo";
import { ESTADOS_CONVERSA, TIPOS_CONVERSA, quandoConversa, tipoConversa } from "@/lib/conversas";

export const metadata: Metadata = { title: "Linha privada" };

export default async function Mensagens({ searchParams }: PageProps<"/painel/mensagens">) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel/mensagens");
  if (!(u.eAdmin || u.eSecretaria || u.eLider)) redirect("/painel?sem_permissao=1");
  const sp = await searchParams;
  const filtro = typeof sp.ver === "string" ? sp.ver : "abertas";
  const db = await criarClienteServidor();
  let q = db.from("conversas").select("id, user_id, tipo, assunto, status, nova_para_igreja, atualizado_em, grupos(nome)").order("atualizado_em", { ascending: false }).limit(200);
  // O líder vê o que escreveram para os grupos dele (e não as conversas que ele mesmo abriu)
  if (!u.eSecretaria) q = q.in("grupo_id", u.gruposLiderados);
  if (filtro === "abertas") q = q.neq("status", "encerrada");
  else if (filtro === "encerradas") q = q.eq("status", "encerrada");
  else if (TIPOS_CONVERSA[filtro]) q = q.eq("tipo", filtro);
  const { data: conversas } = await q;
  const { data: nomes } = conversas?.length ? await db.rpc("nomes_de_quem_procurou") : { data: [] };
  const nome = new Map((nomes ?? []).map((p) => [p.user_id, p.nome]));

  const abas = [
    ["abertas", "Abertas"],
    ...Object.entries(TIPOS_CONVERSA)
      .filter(([, t]) => u.eAdmin || (u.eSecretaria && t.secretaria))
      .map(([k, t]) => [k, t.rotulo]),
    ["encerradas", "Encerradas"],
  ];

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo="Linha privada" resumo="Mensagens confidenciais das pessoas." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="vermelho" icone="envelope" />
      <p className="mt-4 max-w-2xl text-apagado">
        {u.eAdmin ? "Pedidos de ajuda, missões e “Falar com o pastor” só os super admins (pastores) veem." : u.eSecretaria ? "Pedidos de ajuda, de missões e “Falar com o pastor” vão direto para os pastores." : "Aqui chega o que escreveram para você como líder. Só você e os pastores leem."}
      </p>
      <nav className="mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="Filtrar">
        {abas.map(([k, r]) => (
          <Link key={k} href={`/painel/mensagens?ver=${k}`} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${k === filtro ? "bg-texto text-fundo" : "border border-linha"}`}>
            {r}
          </Link>
        ))}
      </nav>
      {!conversas?.length ? (
        <p className="mt-6 text-apagado">Nenhuma conversa aqui.</p>
      ) : (
        <ul className="notranslate mt-4 divide-y divide-linha rounded-3xl border border-linha" translate="no">
          {conversas.map((c) => {
            const t = tipoConversa(c.tipo);
            return (
              <li key={c.id}>
                <Link href={`/painel/mensagens/${c.id}`} className="flex items-center gap-3 p-4">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${t.cor}`}>
                    <Icone nome={t.icone} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{c.assunto}</span>
                    <span className="text-xs text-apagado">
                      {nome.get(c.user_id) ?? "Pessoa"} · {c.grupos?.nome ?? t.rotulo} · {ESTADOS_CONVERSA[c.status]} · {quandoConversa(c.atualizado_em)}
                    </span>
                  </span>
                  {c.nova_para_igreja && c.status !== "encerrada" && <span className="h-3 w-3 shrink-0 rounded-full bg-vermelho" aria-label="Nova mensagem" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Container>
  );
}
