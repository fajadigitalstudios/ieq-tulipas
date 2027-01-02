import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "@/components/link";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TIPOS_ATIVIDADE } from "@/config/painel";
import { Logo } from "@/components/kids/professor/folhas";
import { Markdown } from "@/components/markdown";
import { BotaoImprimir } from "@/components/kids/professor/botao-imprimir";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";

export const metadata: Metadata = { title: "Atividade" };

/** A atividade para ler na hora da aula ou imprimir. */
export default async function Atividade({ params }: PageProps<"/painel/professores/[id]">) {
  const { id } = await params;
  const u = await usuarioAtual();
  if (!u?.eEnsino) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const { data: a } = await db.from("atividades_area").select("*, areas_ensino(nome)").eq("id", id).maybeSingle();
  if (!a) notFound();
  const volta = `/painel/professores?area=${a.area_id}`;
  const botao = "flex min-h-12 items-center gap-2 rounded-full border border-linha px-5 font-semibold";
  return (
    <Container className="imprime-sozinha max-w-3xl py-6 sm:py-10">
      <div className="so-tela mb-6 flex flex-wrap gap-2">
        <Link href={volta} className={botao}>← Voltar</Link>
        <Link href={`/painel/conteudo/atividades/${a.id}?voltar=${encodeURIComponent(volta)}`} className={botao}><Icone nome="editar" className="h-5 w-5" /> Mudar</Link>
        {a.arquivo_url && (
          <a href={a.arquivo_url} target="_blank" rel="noopener noreferrer" className={botao}><Icone nome="documento" className="h-5 w-5" /> Abrir o arquivo</a>
        )}
        <BotaoImprimir sozinho={false} />
      </div>
      <div className="mb-4 hidden justify-end print:flex"><Logo /></div>
      <p className="font-semibold text-apagado">{[a.areas_ensino?.nome, TIPOS_ATIVIDADE.find(([t]) => t === a.tipo)?.[1], a.idade].filter(Boolean).join(" · ")}</p>
      <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide">{a.titulo}</h1>
      {a.passagem && <p className="mt-2 text-lg font-semibold">{a.passagem}</p>}
      {a.materiais && (
        <div className="mt-5 rounded-2xl border border-linha p-4">
          <h2 className="font-bold">Separe antes</h2>
          <p className="whitespace-pre-line">{a.materiais}</p>
        </div>
      )}
      <Markdown texto={a.roteiro} className="mt-6 text-lg" />
    </Container>
  );
}
