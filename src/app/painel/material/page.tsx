import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { adicionarMaterial, tirarMaterial } from "@/lib/acoes/material";
import { PUBLICOS_MATERIAL, nomePublico } from "@/lib/material";
import { Container, Vazio, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { TopoPainel } from "@/components/painel/topo";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";

export const metadata: Metadata = { title: "Material de apoio" };

const iconeDe = (url: string | null) => (url?.match(/\.(pdf|docx?|pptx?|xlsx?)(\?|$)/i) ? "documento" : url?.match(/youtu/) ? "play" : url?.match(/\.(jpe?g|png|webp)(\?|$)/i) ? "imagem" : "link");

export default async function Material({ searchParams }: PageProps<"/painel/material">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u?.eEquipe) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const { data: itens } = await db.from("materiais_apoio").select("id, titulo, descricao, url, publico, criado_em").order("ordem").order("criado_em", { ascending: false });

  // Agrupa por público, na ordem da lista
  const grupos = PUBLICOS_MATERIAL.map(([id, nome]) => ({ id, nome, itens: (itens ?? []).filter((i) => i.publico[0] === id) })).filter((g) => g.itens.length);

  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <TopoPainel titulo="Material de apoio" resumo="Guias, modelos, treinamentos e documentos para a sua função. Você vê só o que é para você." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="areia" icone="documento" />
      <div className="mt-4 space-y-2">
        {sp.ok && <Aviso tipo="ok">Material adicionado.</Aviso>}
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      </div>

      <div className="mt-6 grid gap-3">
        {u.eTelao && (
          <Link href="/painel/telao" className="flex items-center gap-3 rounded-2xl bg-texto p-4 text-fundo">
            <Icone nome="tela" className="h-7 w-7 shrink-0" />
            <span>
              <strong className="block">Telão do culto e Holyrics</strong>
              <span className="text-sm">Artes, avisos e nomes de visitantes para baixar ou abrir no telão.</span>
            </span>
          </Link>
        )}
        {u.ePerguntas && (
          <Link href="/painel/perguntas" className="flex items-center gap-3 rounded-2xl bg-areia p-4 text-texto">
            <Icone nome="ola" className="h-7 w-7 shrink-0" />
            <span>
              <strong className="block">Perguntas para o pastor</strong>
              <span className="text-sm">O que a igreja perguntou, para o telão ou para responder.</span>
            </span>
          </Link>
        )}
        {u.eLideranca && (
      <Link href="/kids/professor" className="flex items-center gap-3 rounded-2xl bg-amarelo p-4 text-zinc-900">
        <Icone nome="lapis" className="h-7 w-7" />
        <span>
          <strong className="block">Professor do Kids</strong>
          <span className="text-sm">Aulas prontas, desenhos e atividades para imprimir.</span>
        </span>
      </Link>
        )}
      </div>

      {u.eEditor && (
        <details className="mt-6 rounded-2xl border border-linha p-4 open:pb-5">
          <summary className="cursor-pointer font-semibold">+ Adicionar material</summary>
          <form action={adicionarMaterial} className="mt-4 space-y-4">
            <label className="block text-sm font-semibold">
              Título
              <input name="titulo" required maxLength={200} className={`${campo} mt-1`} placeholder="Ex.: Guia do líder de célula" />
            </label>
            <label className="block text-sm font-semibold">
              Para que serve (opcional)
              <textarea name="descricao" rows={2} maxLength={1000} className={`${campo} mt-1 font-normal`} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Arquivo (PDF, Word, PowerPoint, imagem)
                <input type="file" name="arquivo" className={`${campo} mt-1`} />
                <span className="mt-1 block text-xs font-normal text-apagado">Até 20 MB.</span>
              </label>
              <label className="block text-sm font-semibold">
                ou link (Drive, YouTube, site)
                <input name="link" type="url" placeholder="https://" className={`${campo} mt-1`} />
              </label>
            </div>
            <fieldset>
              <legend className="text-sm font-semibold">Quem pode ver</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {PUBLICOS_MATERIAL.map(([id, nome]) => (
                  <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-linha px-3 text-sm has-[:checked]:border-texto has-[:checked]:bg-texto has-[:checked]:text-fundo">
                    <input type="checkbox" name="publico" value={id} defaultChecked={id === "equipe"} className="h-4 w-4" /> {nome}
                  </label>
                ))}
              </div>
            </fieldset>
            <button className="min-h-12 rounded-full bg-texto px-6 font-semibold text-fundo">Salvar material</button>
          </form>
        </details>
      )}

      {!grupos.length ? (
        <div className="mt-8">
          <Vazio>Ainda não há material para a sua função. A liderança vai colocar aqui.</Vazio>
        </div>
      ) : (
        grupos.map((g) => (
          <section key={g.id} className="mt-8">
            <h2 className="mb-3 font-titulo text-2xl tracking-wide">{g.nome}</h2>
            <ul className="divide-y divide-linha rounded-2xl border border-linha">
              {g.itens.map((i) => (
                <li key={i.id} className="flex items-center gap-3 p-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amarelo-claro text-zinc-900">
                    <Icone nome={iconeDe(i.url)} className="h-5 w-5" />
                  </span>
                  <a href={i.url ?? "#"} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug hover:underline">{i.titulo}</span>
                    {i.descricao && <span className="line-clamp-2 block text-sm text-apagado">{i.descricao}</span>}
                    {u.eEditor && <span className="block text-xs text-apagado">Para: {i.publico.map(nomePublico).join(", ")}</span>}
                  </a>
                  {u.eEditor && (
                    <form action={tirarMaterial}>
                      <input type="hidden" name="id" value={i.id} />
                      <BotaoConfirmar pergunta="Tirar este material?" className="grid h-10 w-10 place-items-center rounded-full border border-linha">
                        <Icone nome="fechar" className="h-4 w-4" />
                        <span className="sr-only">Tirar</span>
                      </BotaoConfirmar>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </Container>
  );
}
