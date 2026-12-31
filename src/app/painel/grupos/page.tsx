import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { alternarVisivel } from "@/lib/acoes/visibilidade";
import { Container, Vazio } from "@/components/ui";
import { Icone } from "@/components/icone";
import { TopoPainel } from "@/components/painel/topo";
import { SECOES_GRUPO, corDoGrupo, iconeDoGrupo } from "@/lib/grupos";

export const metadata: Metadata = { title: "Grupos" };

function Chave({ tabela, id, visivel, rotulo }: { tabela: "grupos" | "trilhas"; id: string; visivel: boolean; rotulo: string }) {
  return (
    <form action={alternarVisivel}>
      <input type="hidden" name="tabela" value={tabela} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="mostrar" value={visivel ? "0" : "1"} />
      <button
        aria-pressed={visivel}
        title={visivel ? `${rotulo}: aparece no site. Toque para esconder.` : `${rotulo}: escondido. Toque para mostrar.`}
        className={`flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full border px-3 text-xs font-semibold ${visivel ? "border-azul bg-azul-claro text-azul" : "border-linha text-apagado"}`}
      >
        <span className={`relative h-4 w-7 rounded-full ${visivel ? "bg-azul" : "bg-zinc-300"}`}>
          <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${visivel ? "left-3.5" : "left-0.5"}`} />
        </span>
        {rotulo}
      </button>
    </form>
  );
}

export default async function PainelGrupos() {
  const u = await usuarioAtual();
  if (!u || !(u.eEditor || u.eLider || u.eColaborador)) redirect("/painel?sem_permissao=1");
  const meus = [...u.gruposLiderados, ...u.gruposColaborados];
  if (!u.eEditor && meus.length === 1) redirect(`/painel/grupos/${meus[0]}`);

  const db = await criarClienteServidor();
  let q = db.from("grupos").select("id, slug, nome, tipo, status, cor, icone, trilhas(id, status, categoria)").order("ordem");
  if (!u.eEditor) q = q.in("id", meus);
  const { data: grupos } = await q;

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo={u.eEditor ? "Grupos e ministérios" : "Meus grupos"} resumo="Toque no nome para abrir a página do líder." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="azul" icone="pessoas" />
      {u.eEditor && (
        <p className="mt-4 max-w-2xl text-apagado">
          Use as chaves para mostrar ou esconder o grupo e a trilha dele nas Trilhas (por exemplo, quando o grupo está sem líder).
        </p>
      )}
      {u.eEditor && (
        <Link href="/painel/conteudo/grupos/novo?f=tipo:celula&voltar=/painel/grupos" className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-texto px-5 font-semibold text-fundo">
          <Icone nome="casa" className="h-5 w-5" /> Nova célula
        </Link>
      )}
      {!grupos?.length && <Vazio>Nenhum grupo.</Vazio>}
      {SECOES_GRUPO.map(([tipo, titulo]) => {
        const lista = (grupos ?? []).filter((g) => g.tipo === tipo);
        if (!lista.length) return null;
        return (
          <section key={tipo} className="mt-8">
            <h2 className="mb-3 font-titulo text-3xl leading-none tracking-wide">{titulo}</h2>
            <ul className="space-y-2">
              {lista.map((g) => {
                const cor = corDoGrupo(g);
                const escola = g.trilhas.find((t) => t.categoria === "grupos");
                const visivel = g.status === "publicado";
                return (
                  <li key={g.id} className={`flex flex-wrap items-center gap-3 rounded-3xl rounded-br-lg bg-suave p-3`}>
                    <Link href={`/painel/grupos/${g.id}`} className="flex min-w-[15rem] flex-1 items-center gap-3">
                      <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl rounded-br-md ${cor.forte}`}>
                        <Icone nome={iconeDoGrupo(g)} className="h-7 w-7" />
                      </span>
                      <span className={`min-w-0 text-lg font-bold leading-snug ${visivel ? "" : "text-apagado"}`}>{g.nome}</span>
                    </Link>
                    {u.eEditor && (
                      <div className="flex flex-wrap gap-2">
                        <Chave tabela="grupos" id={g.id} visivel={visivel} rotulo="Grupo" />
                        {escola && <Chave tabela="trilhas" id={escola.id} visivel={escola.status === "publicado"} rotulo="Escola" />}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </Container>
  );
}
