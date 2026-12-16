import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { enviarTestemunho } from "@/lib/acoes/participacao";
import { Botao, Container, Vazio, botaoForm, campo } from "@/components/ui";
import { Icone } from "@/components/icone";
import { Aviso } from "@/components/aviso";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Testemunhos" };

export default async function Testemunhos({ searchParams }: PageProps<"/testemunhos">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const { data: lista } = await supabase.from("testemunhos").select("id, titulo, texto, nome_exibicao, criado_em").eq("status", "aprovado").order("criado_em", { ascending: false }).limit(30);

  return (
    <>
      <header className="relative overflow-hidden bg-amarelo text-texto">
        <Container className="py-8 text-center sm:py-14">
          <Icone nome="aspas" className="mx-auto h-12 w-12 sm:h-14 sm:w-14" />
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Testemunhos</h1>
          <p className="mx-auto mt-3 max-w-xl text-texto/80 sm:text-lg">O que Deus tem feito na vida da nossa família.</p>
          <a href="#enviar" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-texto px-6 font-bold text-white hover:bg-zinc-800 lg:hidden">
            <Icone nome="lapis" className="h-5 w-5" /> Contar meu testemunho
          </a>
        </Container>
      </header>
      {(sp.ok || sp.erro) && (
        <Container className="pt-6 lg:hidden">
          {sp.ok ? <Aviso tipo="ok">Obrigado! Seu testemunho será revisado antes de aparecer.</Aviso> : <Aviso tipo="erro">{sp.erro === "curto" ? "Conte um pouco mais (mínimo de 20 letras)." : "Não foi possível enviar."}</Aviso>}
        </Container>
      )}
      <Container className="grid gap-8 py-6 sm:py-10 lg:grid-cols-[1fr_380px] lg:gap-10">
        <section className="space-y-3 sm:space-y-4">
          {!lista?.length && <Vazio>Os primeiros testemunhos aparecem aqui depois de revisados.</Vazio>}
          {lista?.map((t) => (
            <article key={t.id} className="relative overflow-hidden rounded-3xl border border-linha p-5 sm:p-6">
              <span className="pointer-events-none absolute -top-4 right-3 font-titulo text-8xl text-amarelo-claro" aria-hidden>“</span>
              {t.titulo && <h2 className="relative font-titulo text-2xl tracking-wide sm:text-3xl">{t.titulo}</h2>}
              <p className="relative mt-2 whitespace-pre-line leading-relaxed">{t.texto}</p>
              <p className="mt-4 flex items-center gap-2 text-sm text-apagado">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amarelo font-bold text-texto" aria-hidden>
                  {(t.nome_exibicao ?? "?").trim().charAt(0).toUpperCase()}
                </span>
                <span>
                  <span className="font-semibold text-texto">{t.nome_exibicao}</span> · {dataCurta(t.criado_em)}
                </span>
              </p>
            </article>
          ))}
        </section>
        <aside id="enviar" className="h-fit scroll-mt-20 rounded-3xl bg-suave p-5 sm:p-6 lg:sticky lg:top-24">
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
