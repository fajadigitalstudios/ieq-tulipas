import { usuarioAtual } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { moderar } from "@/lib/acoes/painel";
import { Container, Selo, Subtitulo, Vazio, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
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
    <Container className="py-10">
      <Subtitulo>Moderação</Subtitulo>
      <div className="mt-3 space-y-2">
        {sp.ok && <Aviso tipo="ok">Feito.</Aviso>}
        {(sp.erro || error) && <Aviso tipo="erro">Sem permissão ou item inválido. A moderação é de quem tem papel de moderador.</Aviso>}
      </div>
      <div className="mt-6 space-y-4">
        {!pendentes.length && <Vazio>Nada aguardando. 🙌</Vazio>}
        {pendentes.map((f) => (
          <article key={`${f.entidade}-${f.id}`} className="rounded-2xl border border-linha p-5">
            <div className="flex flex-wrap items-center gap-2 text-sm text-apagado">
              <Selo cor={f.entidade === "oracoes" ? "azul" : "amarelo"}>{f.entidade === "oracoes" ? "Oração" : "Testemunho"}</Selo>
              {f.pedido_retirada && <Selo cor="vermelho">Autor pediu retirada</Selo>}
              {f.visibilidade === "equipe" && <Selo>Só equipe</Selo>}
              <span>
                {f.nome_exibicao} · {dataCurta(f.criado_em)}
              </span>
            </div>
            {f.titulo && <h3 className="mt-2 font-bold">{f.titulo}</h3>}
            <p className="mt-2 whitespace-pre-line">{f.texto}</p>
            <form action={moderar} className="mt-4 flex flex-wrap items-center gap-2">
              <input type="hidden" name="entidade" value={f.entidade} />
              <input type="hidden" name="id" value={f.id} />
              <input name="nota" placeholder="Nota para o autor (opcional)" className={`${campo} sm:max-w-xs`} maxLength={500} />
              {f.pedido_retirada ? (
                <button name="acao" value="retirado" className="rounded-full bg-texto px-4 py-2 text-sm font-semibold text-fundo">Retirar</button>
              ) : (
                <>
                  <button name="acao" value="aprovado" className="rounded-full bg-texto px-4 py-2 text-sm font-semibold text-fundo">Aprovar</button>
                  <button name="acao" value="devolvido" className="rounded-full border border-texto px-4 py-2 text-sm font-semibold">Devolver</button>
                  <button name="acao" value="rejeitado" className="rounded-full border border-red-700 px-4 py-2 text-sm font-semibold text-red-700">Rejeitar</button>
                </>
              )}
            </form>
          </article>
        ))}
      </div>
    </Container>
  );
}
