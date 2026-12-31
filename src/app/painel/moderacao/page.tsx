import { usuarioAtual } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { moderar } from "@/lib/acoes/painel";
import { Container, Selo, Vazio, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { TopoPainel } from "@/components/painel/topo";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Moderação" };

export default async function Moderacao({ searchParams }: PageProps<"/painel/moderacao">) {
  const u = await usuarioAtual();
  if (!u || !(u.eAdmin || u.papeis.includes("moderador"))) redirect("/painel?sem_permissao=1");
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const { data: fila, error } = await supabase.rpc("fila_moderacao");
  const pendentes = (fila ?? []).filter((f) => f.status === "pendente" || f.pedido_retirada);

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo="Aprovar pedidos" resumo={pendentes.length ? `${pendentes.length} ${pendentes.length === 1 ? "item aguardando" : "itens aguardando"}. Nada aparece no site antes de aprovar.` : "Tudo em dia."} voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="vermelho" icone="check" />
      <div className="mt-3 space-y-2">
        {sp.ok && <Aviso tipo="ok">Feito.</Aviso>}
        {(sp.erro || error) && <Aviso tipo="erro">Sem permissão ou item inválido. A moderação é de quem tem papel de moderador.</Aviso>}
      </div>
      <div className="mt-6 space-y-4">
        {!pendentes.length && <Vazio>Nada aguardando. </Vazio>}
        {pendentes.map((f) => (
          <article key={`${f.entidade}-${f.id}`} className={`rounded-2xl border p-4 sm:p-5 ${f.pedido_retirada ? "border-red-300" : "border-linha"}`}>
            <div className="flex flex-wrap items-center gap-2 text-sm text-apagado">
              <Selo cor={f.entidade === "oracoes" ? "azul" : "amarelo"}>{f.entidade === "oracoes" ? "Oração" : "Testemunho"}</Selo>
              {f.pedido_retirada && <Selo cor="vermelho">Autor pediu retirada</Selo>}
              {f.visibilidade === "equipe" && <Selo>Só equipe</Selo>}
              <span>
                {f.nome_exibicao} · {dataCurta(f.criado_em)}
              </span>
            </div>
            {f.titulo && <h3 className="mt-2 font-bold">{f.titulo}</h3>}
            <p className="mt-2 whitespace-pre-line rounded-xl bg-suave p-3 leading-relaxed">{f.texto}</p>
            <form action={moderar} className="mt-4 grid gap-2 sm:flex sm:flex-wrap sm:items-center">
              <input type="hidden" name="entidade" value={f.entidade} />
              <input type="hidden" name="id" value={f.id} />
              <input name="nota" placeholder="Nota para o autor (opcional)" className={`${campo} sm:max-w-xs`} aria-label="Nota para o autor" maxLength={500} />
              {f.pedido_retirada ? (
                <button name="acao" value="retirado" className="min-h-12 rounded-full bg-texto px-5 font-semibold text-fundo">Retirar do site</button>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:flex">
                  <button name="acao" value="aprovado" className="min-h-12 rounded-full bg-emerald-700 px-4 text-sm font-bold text-white">{f.entidade === "oracoes" && f.visibilidade === "equipe" ? "✓ Já oramos" : "✓ Aprovar"}</button>
                  <button name="acao" value="devolvido" className="min-h-12 rounded-full border border-texto px-4 text-sm font-semibold">Devolver</button>
                  <button name="acao" value="rejeitado" className="min-h-12 rounded-full border border-texto px-4 text-sm font-semibold">✕ Rejeitar</button>
                </div>
              )}
            </form>
          </article>
        ))}
      </div>
    </Container>
  );
}
