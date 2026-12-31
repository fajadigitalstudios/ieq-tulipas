import { usuarioAtual } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { marcarInteresseAtendido } from "@/lib/acoes/pessoas";
import { TopoPainel } from "@/components/painel/topo";
import { Container, Selo, Vazio } from "@/components/ui";

export const metadata: Metadata = { title: "Interessados em grupos" };

export default async function Interessados() {
  const u = await usuarioAtual();
  if (!u || !(u.eEditor || u.eLider)) redirect("/painel?sem_permissao=1");
  const supabase = await criarClienteServidor();
  const { data: lista } = await supabase.from("grupo_interesses").select("id, contato, mensagem, atendido, criado_em, user_id, grupos(nome)").order("atendido").order("criado_em", { ascending: false }).limit(200);
  const { data: nomes } = lista?.length ? await supabase.rpc("nomes_de_quem_procurou") : { data: [] };
  const nome = new Map((nomes ?? []).map((p) => [p.user_id, p.nome]));

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo="Interessados" resumo="Quem quer participar ou servir num grupo. Chame a pessoa e marque como atendida." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="azul" icone="ola" />
      <div className="mt-6 space-y-3">
        {!lista?.length && <Vazio>Ninguém por enquanto.</Vazio>}
        {lista?.map((l) => (
          <div key={l.id} className={`rounded-2xl border p-4 ${l.atendido ? "border-linha opacity-60" : "border-texto"}`}>
            <div className="flex flex-wrap items-center gap-2">
              <strong>{nome.get(l.user_id) ?? "—"}</strong>
              <Selo cor="azul">{l.grupos?.nome}</Selo>
              {l.atendido && <Selo cor="verde">atendido</Selo>}
            </div>
            {l.contato && <p className="mt-1 text-sm">Contato: {l.contato}</p>}
            {l.mensagem && <p className="mt-1 text-sm text-apagado">{l.mensagem}</p>}
            <form action={marcarInteresseAtendido} className="mt-2">
              <input type="hidden" name="id" value={l.id} />
              <input type="hidden" name="atendido" value={l.atendido ? "0" : "1"} />
              <button className="text-sm font-semibold underline underline-offset-4">{l.atendido ? "Marcar como pendente" : "Marcar como atendido"}</button>
            </form>
          </div>
        ))}
      </div>
    </Container>
  );
}
