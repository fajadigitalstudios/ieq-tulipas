import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { ReceberNoCelular } from "@/components/avisos-escala";
import { Icone } from "@/components/icone";
import { Container, TopoPagina } from "@/components/ui";
import { mudarMeuGrupo } from "@/lib/acoes/convites";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Meus grupos", robots: { index: false } };

const FUNCAO: Record<string, string> = { lider: "Você lidera", vice_lider: "Você é vice-líder", colaborador: "Você colabora com a página", integrante: "Você está no grupo" };

/** A pessoa diz de quais grupos ela é. O líder confirma, e ela passa a aparecer na hora de montar a escala. */
export default async function MeusGrupos({ searchParams }: PageProps<"/perfil/grupos">) {
  const [sp, u] = await Promise.all([searchParams, usuarioAtual()]);
  if (!u) redirect("/entrar?voltar=/perfil/grupos");
  const db = await criarClienteServidor();
  const [{ data: grupos }, { data: meus }] = await Promise.all([
    db.from("grupos").select("id, nome").eq("status", "publicado").neq("tipo", "igreja").order("ordem"),
    db.from("grupo_membros").select("grupo_id, funcao, status").eq("user_id", u.id).in("status", ["ativo", "pendente"]),
  ]);
  const situacao = new Map((meus ?? []).map((m) => [m.grupo_id, m]));
  // Os da pessoa primeiro
  const lista = [...(grupos ?? [])].sort((a, b) => Number(situacao.has(b.id)) - Number(situacao.has(a.id)));
  const botao = "min-h-12 shrink-0 rounded-full px-5 font-bold";

  return (
    <>
      <TopoPagina estreito titulo="Meus grupos" resumo="Toque nos grupos de que você já participa. O líder confirma e pode colocar você na escala." voltar={{ href: "/perfil", rotulo: "Meu perfil" }} />
      <Container className="max-w-3xl py-8">
        {sp.erro && <Aviso tipo="erro">Não deu certo. Tente de novo.</Aviso>}
        <ul className="space-y-2">
          {lista.map((g) => {
            const m = situacao.get(g.id);
            return (
              <li key={g.id} className={`flex min-h-20 items-center gap-3 rounded-3xl rounded-br-lg px-5 py-3 ${m ? "bg-areia" : "bg-suave"}`}>
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-snug">{g.nome}</p>
                  {m && (
                    <p className="flex items-center gap-1.5 text-sm">
                      <Icone nome={m.status === "ativo" ? "check" : "ampulheta"} className="h-4 w-4 shrink-0" /> {m.status === "ativo" ? FUNCAO[m.funcao] : "Esperando o líder confirmar"}
                    </p>
                  )}
                </div>
                {(!m || m.funcao === "integrante") && (
                  <form action={mudarMeuGrupo}>
                    <input type="hidden" name="grupo" value={g.id} />
                    {m && <input type="hidden" name="sair" value="1" />}
                    <button className={`${botao} ${m ? "border-2 border-texto" : "bg-texto text-fundo"}`}>
                      {!m ? "Sou deste" : m.status === "ativo" ? "Sair" : "Cancelar"}
                      <span className="sr-only">: {g.nome}</span>
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
        <ReceberNoCelular />
      </Container>
    </>
  );
}
