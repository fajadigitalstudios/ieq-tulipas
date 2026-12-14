import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { enviarOracao, marcarOramos } from "@/lib/acoes/participacao";
import { Botao, Container, TopoPagina, Vazio, botaoForm, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Pedidos de oração" };

export default async function Oracoes({ searchParams }: PageProps<"/oracoes">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: pedidos }, { data: meus }] = await Promise.all([
    supabase.from("oracoes").select("id, nome_exibicao, texto, oramos, criado_em").eq("status", "aprovado").eq("visibilidade", "publicacao").order("criado_em", { ascending: false }).limit(30),
    usuario ? supabase.from("oracao_oramos").select("oracao_id").eq("user_id", usuario.id) : Promise.resolve({ data: [] as { oracao_id: string }[] }),
  ]);
  const jaOrei = new Set((meus ?? []).map((m) => m.oracao_id));

  return (
    <>
      <TopoPagina titulo="Pedidos de oração" resumo="Compartilhe seu pedido. A equipe de intercessão ora por cada um." />
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_380px]">
        <section>
          <h2 className="mb-4 font-titulo text-3xl tracking-wide">Mural de oração</h2>
          {!pedidos?.length ? (
            <Vazio>Nenhum pedido público ainda.</Vazio>
          ) : (
            <ul className="space-y-3">
              {pedidos.map((p) => (
                <li key={p.id} className="rounded-2xl border border-linha p-5">
                  <p className="whitespace-pre-line">{p.texto}</p>
                  <div className="mt-3 flex items-center justify-between text-sm text-apagado">
                    <span>
                      {p.nome_exibicao} · {dataCurta(p.criado_em)}
                    </span>
                    {usuario ? (
                      <form action={marcarOramos}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className={`rounded-full border px-3 py-1 font-semibold ${jaOrei.has(p.id) ? "border-texto bg-texto text-fundo" : "border-linha"}`}>🙏 Orei ({p.oramos})</button>
                      </form>
                    ) : (
                      <span>🙏 {p.oramos}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside id="enviar" className="h-fit scroll-mt-24 rounded-3xl bg-suave p-6">
          <h2 className="font-titulo text-3xl tracking-wide">Fazer um pedido</h2>
          {sp.ok && <Aviso tipo="ok">Recebemos seu pedido. Estamos orando com você.</Aviso>}
          {sp.erro && <Aviso tipo="erro">{sp.erro === "curto" ? "Escreva um pouco mais sobre o pedido." : "Não foi possível enviar."}</Aviso>}
          {usuario ? (
            <form action={enviarOracao} className="mt-4 space-y-3">
              <textarea name="texto" required minLength={5} maxLength={2000} rows={5} className={campo} placeholder="Pelo que podemos orar?" aria-label="Seu pedido" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="anonimo" /> Enviar sem meu nome
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="publico" /> Pode aparecer no mural (depois de revisado)
              </label>
              <p className="text-xs text-apagado">Sem marcar o mural, só a equipe de oração lê.</p>
              <button className={`${botaoForm} w-full`}>Enviar pedido</button>
            </form>
          ) : (
            <div className="mt-4">
              <p className="mb-3 text-apagado">Entre para enviar seu pedido com segurança.</p>
              <Botao href="/entrar?voltar=/oracoes">Entrar</Botao>
            </div>
          )}
        </aside>
      </Container>
    </>
  );
}
