import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { notFound, redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { apagarNoticia, salvarNoticia } from "@/lib/acoes/noticias";
import { CATEGORIAS_NOTICIA } from "@/lib/noticias";
import { Container, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";

export const metadata: Metadata = { title: "Escrever notícia" };

const OK: Record<string, string> = {
  rascunho: "Rascunho salvo. Só você e o super admin veem.",
  pendente: "Enviada para aprovação. O super admin vai ler e publicar.",
  publicado: "Publicada no blog.",
};

export default async function EditarNoticia({ params, searchParams }: PageProps<"/painel/blog/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u?.eBlog) redirect("/painel?sem_permissao=1");
  const nova = id === "nova";
  const db = await criarClienteServidor();
  const n = nova ? null : (await db.from("noticias").select("*").eq("id", id).maybeSingle()).data;
  if (!nova && !n) notFound();
  const travada = !!n && n.status === "publicado" && !u.eEditor;

  return (
    <Container className="max-w-3xl py-10">
      <Link href="/painel/blog" className="text-sm font-semibold text-apagado">← Blog</Link>
      <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide">{nova ? "Escrever notícia" : "Editar notícia"}</h1>
      <div className="mt-4 space-y-2">
        {typeof sp.ok === "string" && OK[sp.ok] && <Aviso tipo="ok">{OK[sp.ok]}</Aviso>}
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
        {n?.status === "recusado" && n.motivo_recusa && <Aviso tipo="erro">O super admin pediu ajuste: {n.motivo_recusa}</Aviso>}
        {travada && <Aviso tipo="erro">Esta notícia já está no ar. Para mudar, peça ao super admin.</Aviso>}
        {n && (
          <Link href={`/blog/${n.slug}`} target="_blank" className="inline-block text-sm font-semibold underline underline-offset-4">
            Ver como fica no site
          </Link>
        )}
      </div>

      <form action={salvarNoticia} className="mt-6 space-y-5">
        <input type="hidden" name="id" value={id} />
        <fieldset disabled={travada} className="space-y-5">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Título *</span>
            <input name="titulo" required maxLength={180} defaultValue={n?.titulo ?? ""} className={`${campo} text-lg font-bold`} placeholder="Ex.: Igreja faz mutirão de Natal no bairro" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Linha fina (resumo de uma frase)</span>
            <textarea name="linha_fina" rows={2} maxLength={300} defaultValue={n?.linha_fina ?? ""} className={campo} placeholder="Aparece embaixo do título e quando a notícia é compartilhada." />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Editoria</span>
              <select name="categoria" defaultValue={n?.categoria ?? "igreja"} className={campo}>
                {CATEGORIAS_NOTICIA.map(([c, nome]) => (
                  <option key={c} value={c}>
                    {nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Quem escreveu</span>
              <input name="autor_nome" maxLength={120} defaultValue={n?.autor_nome ?? u.perfil?.nome ?? ""} className={campo} />
            </label>
          </div>

          <div className="rounded-2xl border border-linha p-4">
            <span className="block text-sm font-semibold">Foto de capa</span>
            <span className="mb-2 mt-1 block rounded-lg bg-amarelo-claro px-3 py-2 text-xs text-zinc-900">Tamanho ideal: 1600 × 900 px, deitada (16:9). Até 8 MB.</span>
            {n?.capa_url && (
              <div className="relative mb-3 aspect-[16/9] w-full max-w-sm overflow-hidden rounded-xl bg-suave">
                <Image src={n.capa_url} alt="" fill sizes="384px" className="object-cover" />
              </div>
            )}
            <input type="hidden" name="capa_url" value={n?.capa_url ?? ""} />
            <input type="file" name="capa" accept="image/*" className={campo} />
            <label className="mt-3 block">
              <span className="mb-1 block text-xs font-semibold text-apagado">Crédito da foto (opcional)</span>
              <input name="capa_credito" maxLength={200} defaultValue={n?.capa_credito ?? ""} className={campo} placeholder="Foto: Ministério de Mídia" />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Texto da notícia</span>
            <textarea name="corpo" rows={18} defaultValue={n?.corpo ?? ""} className={`${campo} font-normal leading-relaxed`} placeholder="Escreva aqui. Deixe uma linha em branco entre os parágrafos." />
            <span className="mt-2 block rounded-xl bg-suave p-3 text-xs leading-relaxed text-apagado">
              <strong className="text-texto">Dicas de formatação:</strong> linha em branco = novo parágrafo · <code>## Intertítulo</code> · <code>- item</code> para lista · <code>**negrito**</code> · <code>&gt; frase em destaque</code>
            </span>
          </label>

          {u.eEditor && (
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-linha p-4">
              <input type="checkbox" name="destaque" defaultChecked={n?.destaque} className="mt-1 h-5 w-5" />
              <span>
                <span className="block font-semibold">Manchete</span>
                <span className="text-xs text-apagado">Fica em primeiro, grande, no topo do blog.</span>
              </span>
            </label>
          )}

          <div className="sticky bottom-3 z-10 flex flex-wrap gap-2 rounded-2xl border border-linha bg-fundo/95 p-3 shadow-lg backdrop-blur">
            <button name="acao" value="rascunho" className="min-h-12 rounded-full border border-linha px-5 font-semibold">
              Salvar rascunho
            </button>
            {u.eEditor ? (
              <button name="acao" value="publicar" className="min-h-12 flex-1 rounded-full bg-texto px-6 font-semibold text-fundo">
                {n?.status === "publicado" ? "Salvar e manter no ar" : "Publicar agora"}
              </button>
            ) : (
              <button name="acao" value="enviar" className="min-h-12 flex-1 rounded-full bg-texto px-6 font-semibold text-fundo">
                Enviar para aprovação
              </button>
            )}
          </div>
        </fieldset>
      </form>

      {n && !travada && (
        <form action={apagarNoticia} className="mt-8">
          <input type="hidden" name="id" value={n.id} />
          <BotaoConfirmar pergunta="Apagar esta notícia de vez?" className="text-sm font-semibold text-vermelho underline underline-offset-4">
            Apagar notícia
          </BotaoConfirmar>
        </form>
      )}
    </Container>
  );
}
