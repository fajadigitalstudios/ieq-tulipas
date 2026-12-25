import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { enviarTestemunho } from "@/lib/acoes/participacao";
import { Botao, Container, Vazio, botaoForm, campo, TopoPagina, PASTILHA_TOPO } from "@/components/ui";
import { Icone } from "@/components/icone";
import { Aviso } from "@/components/aviso";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Testemunhos de fé", description: "Testemunhos de quem viveu o agir de Deus, contados por quem faz parte da Igreja Quadrangular Tulipas, em Jundiaí." };

export default async function Testemunhos({ searchParams }: PageProps<"/testemunhos">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const { data: lista } = await supabase.from("testemunhos").select("id, titulo, texto, nome_exibicao, criado_em").eq("status", "aprovado").order("criado_em", { ascending: false }).limit(30);

  return (
    <>
      <TopoPagina titulo="Testemunhos" resumo="O que Deus tem feito na vida da nossa família." cor="amarelo" icone="aspas">
        <a href="#enviar" className={`${PASTILHA_TOPO} mt-5 lg:hidden`}>
          <Icone nome="lapis" className="h-5 w-5" /> Contar meu testemunho
        </a>
      </TopoPagina>
      {(sp.ok || sp.erro) && (
        <Container className="pt-6 lg:hidden">
          {sp.ok ? <Aviso tipo="ok">Obrigado! Seu testemunho será revisado antes de aparecer.</Aviso> : <Aviso tipo="erro">{sp.erro === "curto" ? "Conte um pouco mais (mínimo de 20 letras)." : "Não foi possível enviar."}</Aviso>}
        </Container>
      )}
      <Container className="grid gap-8 py-6 sm:py-10 lg:grid-cols-[1fr_380px] lg:gap-10">
        <section className="space-y-3 sm:space-y-4">
          {!lista?.length && <Vazio>Os primeiros testemunhos aparecem aqui depois de revisados.</Vazio>}
          {lista?.map((t) => (
            <article key={t.id} className="relative border-b border-linha pb-6">
                      {t.titulo && <h2 className="relative font-titulo text-2xl tracking-wide sm:text-3xl">{t.titulo}</h2>}
              <p className="relative mt-2 whitespace-pre-line leading-relaxed">{t.texto}</p>
              <p className="mt-4 flex items-center gap-2 text-sm text-apagado">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amarelo font-bold text-zinc-900" aria-hidden>
                  {(t.nome_exibicao ?? "?").trim().charAt(0).toUpperCase()}
                </span>
                <span>
                  <span className="font-semibold text-texto">{t.nome_exibicao}</span> · {dataCurta(t.criado_em)}
                </span>
              </p>
            </article>
          ))}
        </section>
        <aside id="enviar" className="h-fit scroll-mt-20 rounded-[2.25rem] rounded-br-lg bg-suave p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-titulo text-3xl tracking-wide">Contar meu testemunho</h2>
          {sp.ok && <Aviso tipo="ok">Obrigado! Seu testemunho será revisado antes de aparecer.</Aviso>}
          {sp.erro && <Aviso tipo="erro">{sp.erro === "curto" ? "Conte um pouco mais (mínimo de 20 letras)." : "Não foi possível enviar."}</Aviso>}
          {usuario ? (
            <form action={enviarTestemunho} className="mt-4 space-y-3">
              <input name="titulo" maxLength={120} className={campo} placeholder="Título (opcional)" aria-label="Título" />
              <textarea name="texto" required minLength={20} maxLength={5000} rows={7} className={campo} placeholder="O que aconteceu?" aria-label="Testemunho" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="anonimo" /> Publicar sem meu nome
              </label>
              <button className={`${botaoForm} w-full`}>Enviar para revisão</button>
            </form>
          ) : (
            <div className="mt-4">
              <Botao href="/entrar?voltar=/testemunhos">Entrar</Botao>
            </div>
          )}
        </aside>
      </Container>
    </>
  );
}
