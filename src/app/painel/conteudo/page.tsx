import type { Metadata } from "next";
import Link from "next/link";
import { entidades } from "@/config/painel";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { escopoDe } from "@/lib/painel";
import { Container, Subtitulo } from "@/components/ui";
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

  return (
    <Container className="py-6 sm:py-10">
      <Subtitulo>Conteúdo do site</Subtitulo>
      <p className="mt-1 text-apagado">Escolha o que quer mudar. Tudo que você salva aparece no site na hora.</p>
      {u.eEditor && <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href="/painel/configuracoes" className="rounded-2xl bg-texto p-5 text-fundo">
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Geral</span>
          <span className="block text-lg font-bold">Dados da igreja, horários e Pix</span>
          <span className="block text-sm text-zinc-300">Endereço, WhatsApp, redes, horários dos cultos.</span>
        </Link>
      </div>}
      {grupos.map((g) => (
        <section key={g} className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-titulo text-3xl tracking-wide">
            {iconeGrupo[g] && <Icone nome={iconeGrupo[g]} className="h-6 w-6" />}
            {g}
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
            {visiveis
              .filter((e) => e.grupo === g)
              .map((e) => (
                <Link key={e.slug} href={`/painel/conteudo/${e.slug}`} className="rounded-2xl border border-linha p-3 hover:border-texto sm:p-5">
                  <span className="block font-bold leading-tight sm:text-lg">{e.nome}</span>
                  {e.descricao && <span className="mt-0.5 line-clamp-2 block text-xs text-apagado sm:text-sm">{e.descricao}</span>}
                </Link>
              ))}
          </div>
        </section>
      ))}
    </Container>
  );
}
