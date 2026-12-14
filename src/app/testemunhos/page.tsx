import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { enviarTestemunho } from "@/lib/acoes/participacao";
import { Botao, Container, TopoPagina, Vazio, botaoForm, campo } from "@/components/ui";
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
      <TopoPagina titulo="Testemunhos" resumo="O que Deus tem feito na vida da nossa família." />
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_380px]">
        <section className="space-y-4">
          {!lista?.length && <Vazio>Os primeiros testemunhos aparecem aqui depois de revisados.</Vazio>}
          {lista?.map((t) => (
            <article key={t.id} className="rounded-2xl border border-linha p-6">
              {t.titulo && <h2 className="font-titulo text-3xl tracking-wide">{t.titulo}</h2>}
              <p className="mt-2 whitespace-pre-line">{t.texto}</p>
              <p className="mt-3 text-sm text-apagado">
                {t.nome_exibicao} · {dataCurta(t.criado_em)}
              </p>
            </article>
          ))}
        </section>
        <aside id="enviar" className="h-fit scroll-mt-24 rounded-3xl bg-suave p-6">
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
