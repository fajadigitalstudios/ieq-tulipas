import { notFound } from "next/navigation";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { BotaoImprimir } from "@/components/botao-imprimir";
import type { Devocional } from "@/lib/acoes/estudo";

export const metadata = { title: "Imprimir", robots: { index: false } };

const publicos: Record<string, string> = { eu: "Devocional pessoal", outra_pessoa: "Para compartilhar a fé", grupo: "Mensagem para grupo" };

/** Versão para imprimir ou salvar em PDF (Ctrl+P → Salvar como PDF). */
export default async function Imprimir({ params }: PageProps<"/estudar/meus-documentos/[id]/imprimir">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await criarClienteServidor();
  const { data: doc } = await supabase.from("documentos").select("id, titulo, tipo, conteudo, atualizado_em").eq("id", id).maybeSingle();
  if (!doc) notFound();
  const c = (doc.conteudo ?? {}) as Partial<Devocional> & { texto?: string; passagem?: string; pontos?: string[] };
  const paragrafos = (t?: string) => (t ?? "").split(/\n+/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>);

  return (
    <div className="bg-suave px-4 py-8 print:bg-white print:p-0">
      <style>{`@media print { @page { size: A4; margin: 18mm } body * { visibility: hidden } .folha, .folha * { visibility: visible } .folha { position: absolute; inset: 0; box-shadow: none; padding: 0; max-width: none } }`}</style>
      <div className="mx-auto mb-4 flex max-w-3xl flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/estudar/meus-documentos/${doc.id}`} className="font-semibold underline underline-offset-4">
          ← Voltar a editar
        </Link>
        <BotaoImprimir />
      </div>
      <p className="mx-auto mb-4 max-w-3xl text-sm text-apagado print:hidden">Na janela que abrir, escolha “Salvar como PDF” para guardar no celular ou computador.</p>
      <article className="folha mx-auto max-w-3xl space-y-6 rounded-3xl bg-white p-10 leading-relaxed text-zinc-900 shadow-xl">
        <header className="border-b-2 border-amber-600 pb-4">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-700">{publicos[c.publico ?? ""] ?? (doc.tipo === "esboco" ? "Esboço" : "Devocional")}</p>
          <h1 className="mt-1 font-titulo text-5xl tracking-wide">{c.tema || doc.titulo}</h1>
          {(c.base || c.passagem) && <p className="mt-1 font-semibold text-zinc-600">{c.base || c.passagem}</p>}
        </header>
        {c.introducao && <section className="space-y-2">{paragrafos(c.introducao)}</section>}
        {c.texto && !c.versiculos && <section className="space-y-2">{paragrafos(c.texto)}</section>}
        {!!c.pontos?.length && (
          <ol className="list-decimal space-y-1 pl-6">
            {c.pontos.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ol>
        )}
        {c.versiculos?.map((v, i) => (
          <section key={i} className="break-inside-avoid">
            <h2 className="text-lg font-bold">
              {i + 1}. {v.ref}
            </h2>
            <blockquote className="mt-1 border-l-4 border-amber-500 pl-4 italic text-zinc-700">“{v.texto}”</blockquote>
            {v.nota && <div className="mt-2 space-y-2">{paragrafos(v.nota)}</div>}
          </section>
        ))}
        {c.aplicacao && (
          <section className="break-inside-avoid rounded-2xl bg-amber-50 p-5">
            <h2 className="font-bold">Aplicação</h2>
            <div className="mt-1 space-y-2">{paragrafos(c.aplicacao)}</div>
          </section>
        )}
        {c.oracao && (
          <section className="break-inside-avoid">
            <h2 className="font-bold">Oração</h2>
            <div className="mt-1 space-y-2 italic">{paragrafos(c.oracao)}</div>
          </section>
        )}
        <footer className="border-t border-zinc-200 pt-3 text-xs text-zinc-500">
          IEQ Tulipas · Textos bíblicos: Bíblia Livre (BLIVRE), CC BY 3.0 Brasil.
        </footer>
      </article>
    </div>
  );
}
