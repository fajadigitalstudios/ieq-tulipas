import type { Metadata } from "next";
import Link from "@/components/link";
import { entidades, type Entidade } from "@/config/painel";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { escopoDe } from "@/lib/painel";
import { Container } from "@/components/ui";
import { TopoPainel } from "@/components/painel/topo";
import { Icone, type NomeIcone } from "@/components/icone";

export const metadata: Metadata = { title: "Conteúdo" };

export default async function Conteudo() {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel/conteudo");
  // Cada pessoa vê só as seções que pode mexer.
  const visiveis = entidades.filter((e) => !e.oculta && escopoDe(u, e));
  if (!visiveis.length) redirect("/painel?sem_permissao=1");
  const grupos = [...new Set(visiveis.map((e) => e.grupo))];
  const iconeGrupo: Record<string, NomeIcone> = { Igreja: "igreja", Agenda: "calendario", Assistir: "tela", Estudar: "biblia", Kids: "tulipa", Site: "globo" };

  const corGrupo: Record<string, string> = { Igreja: "bg-vermelho-claro", Agenda: "bg-amarelo-claro", Assistir: "bg-azul-claro", Estudar: "bg-roxo-claro", Kids: "bg-amarelo-claro" };
  const podeCriar = (e: Entidade) => e.podeCriar !== false && !(e.slug === "grupos" && escopoDe(u, e) === "meusGrupos");

  return (
    <Container className="max-w-4xl py-6 sm:py-10">
      <TopoPainel titulo="O que você quer mudar?" resumo="Toque no nome para ver e mudar. Toque no + para criar um novo." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="roxo" icone="editar" />
      <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
        {grupos.map((g) => (
          <section key={g} className="overflow-hidden rounded-2xl border border-linha">
            <h2 className={`flex items-center gap-2 px-4 py-3 font-titulo text-2xl tracking-wide ${corGrupo[g] ?? "bg-suave"}`}>
              {iconeGrupo[g] && <Icone nome={iconeGrupo[g]} className="h-6 w-6" />}
              {g}
            </h2>
            <ul className="divide-y divide-linha">
              {g === "Igreja" && u.eEditor && (
                <li>
                  <Link href="/painel/configuracoes" className="flex min-h-13 items-center px-4 py-2 font-semibold hover:bg-suave">
                    Endereço, horários, redes e Pix
                  </Link>
                </li>
              )}
              {visiveis
                .filter((e) => e.grupo === g)
                .map((e) => (
                  <li key={e.slug} className="flex items-stretch">
                    <Link href={`/painel/conteudo/${e.slug}`} className="flex min-h-13 flex-1 items-center px-4 py-2 font-semibold hover:bg-suave">
                      {e.nome}
                    </Link>
                    {podeCriar(e) && (
                      <Link href={`/painel/conteudo/${e.slug}/novo`} aria-label={`Criar ${e.singular}`} className="flex w-14 items-center justify-center border-l border-linha text-2xl hover:bg-suave">
                        +
                      </Link>
                    )}
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </Container>
  );
}
