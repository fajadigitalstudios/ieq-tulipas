import type { Metadata } from "next";
import { Aviso } from "@/components/aviso";
import Link from "@/components/link";
import { Botao, Container, Selo, TopoPagina, Vazio, botaoForm, campo } from "@/components/ui";
import { apagarMinhaAjuda, oferecerAjuda, pedirAjuda } from "@/lib/acoes/ajuda";
import { TIPOS_AJUDA, tipoAjuda } from "@/lib/ajuda";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Mural de ajuda", description: "Precisa de carona, cesta básica ou visita? Ou pode ajudar alguém? Fale com a IEQ Tulipas pelo mural de ajuda." };

const ERROS: Record<string, string> = {
  dados: "Confira o texto, o WhatsApp com DDD e a autorização.",
  limite: "Você já fez 3 pedidos hoje. Se for urgente, fale com a igreja pelo WhatsApp.",
};
const SITUACAO: Record<string, string> = { nova: "A equipe vai ler", mural: "No mural", resolvida: "Resolvido" };

const zap = (
  <label className="block font-semibold">
    Seu WhatsApp com DDD
    <input name="telefone" type="tel" inputMode="tel" required minLength={10} maxLength={20} autoComplete="tel-national" className={`${campo} mt-1 font-normal`} />
  </label>
);
const aceite = (
  <label className="flex items-start gap-3">
    <input type="checkbox" name="aceito" required className="mt-1 h-5 w-5 shrink-0" />
    <span>Tenho 18 anos ou mais e autorizo os pastores e a secretaria a verem meu nome e meu WhatsApp para combinar a ajuda.</span>
  </label>
);

export default async function MuralDeAjuda({ searchParams }: PageProps<"/ajuda">) {
  const { ok, erro } = await searchParams;
  const u = await usuarioAtual();
  const db = await criarClienteServidor();
  const [{ data: mural }, { data: minhas }] = u
    ? await Promise.all([db.rpc("mural_de_ajuda"), db.from("ajudas").select("id, tipo, texto, situacao").eq("user_id", u.id).order("criado_em", { ascending: false }).limit(20)])
    : [{ data: [] }, { data: [] }];
  const dosOutros = (mural ?? []).filter((a) => !a.minha);
  return (
    <>
      <TopoPagina estreito cor="vermelho" icone="maos" titulo="Mural de ajuda" resumo="Uma família cuida da outra. Peça ajuda ou ajude alguém." />
      <Container className="max-w-xl py-8">
        {!u ? (
          <div className="rounded-3xl rounded-br-lg bg-suave p-5">
            <p>Entre na sua conta para ver o mural, pedir ou oferecer ajuda.</p>
            <Botao href="/entrar?voltar=/ajuda" className="mt-4 w-full">Entrar</Botao>
          </div>
        ) : (
          <>
            {ok && <div className="mb-6"><Aviso tipo="ok">{ok === "oferta" ? "Obrigado! A igreja vai chamar você no WhatsApp para combinar." : "Recebemos o seu pedido. A igreja vai ler e falar com você."}</Aviso></div>}
            {erro && <div className="mb-6"><Aviso tipo="erro">{ERROS[String(erro)] ?? "Não consegui enviar agora. Tente de novo."}</Aviso></div>}
            <Botao href="#pedir" className="w-full">Preciso de ajuda</Botao>

            <section aria-labelledby="mural" className="mt-8">
              <h2 id="mural" className="font-titulo text-3xl leading-none tracking-wide">Quem precisa</h2>
              <div className="mt-3 space-y-3">
                {!dosOutros.length && <Vazio>Nenhum pedido no mural agora.</Vazio>}
                {dosOutros.map((a) => (
                  <article key={a.id} className="rounded-3xl rounded-br-lg bg-suave p-5">
                    <h3 className="text-lg font-bold">{tipoAjuda(a.tipo)}</h3>
                    <p className="whitespace-pre-line break-words">{a.texto}</p>
                    {a.ja_ofereci ? (
                      <p className="mt-3 font-bold">Você se ofereceu para ajudar.</p>
                    ) : (
                      <details className="mt-3">
                        <summary className="inline-flex min-h-12 cursor-pointer list-none items-center rounded-full bg-texto px-5 font-bold text-fundo [&::-webkit-details-marker]:hidden">Posso ajudar<span className="sr-only">: {a.texto}</span></summary>
                        <form action={oferecerAjuda} className="mt-4 space-y-4">
                          <input type="hidden" name="id" value={a.id} />
                          {zap}
                          {aceite}
                          <button className={`${botaoForm} w-full`}>Quero ajudar</button>
                        </form>
                      </details>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {!!minhas?.length && (
              <section aria-labelledby="meus" className="mt-10">
                <h2 id="meus" className="font-titulo text-3xl leading-none tracking-wide">O que eu pedi</h2>
                <ul className="mt-3 divide-y divide-linha">
                  {minhas.map((a) => (
                    <li key={a.id} className="py-3">
                      <p className="flex flex-wrap items-center gap-2 font-bold">{tipoAjuda(a.tipo)} <Selo cor={a.situacao === "resolvida" ? "verde" : "amarelo"}>{SITUACAO[a.situacao]}</Selo></p>
                      <p className="whitespace-pre-line break-words">{a.texto}</p>
                      <form action={apagarMinhaAjuda}>
                        <input type="hidden" name="id" value={a.id} />
                        <button className="min-h-11 font-semibold underline underline-offset-4">Apagar<span className="sr-only"> {a.texto}</span></button>
                      </form>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <form id="pedir" action={pedirAjuda} className="mt-10 scroll-mt-24 space-y-5">
              <h2 className="font-titulo text-3xl leading-none tracking-wide">Preciso de ajuda</h2>
              <fieldset>
                <legend className="font-semibold">Do que você precisa?</legend>
                <div className="mt-2 space-y-2">
                  {Object.entries(TIPOS_AJUDA).map(([v, r], i) => (
                    <label key={v} className="flex min-h-12 items-center gap-3 rounded-2xl bg-suave px-4">
                      <input type="radio" name="tipo" value={v} defaultChecked={!i} className="h-5 w-5 shrink-0" /> {r}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="block font-semibold">
                Conte em poucas palavras
                <textarea name="texto" required minLength={5} maxLength={300} rows={3} aria-describedby="dica-ajuda" className={`${campo} mt-1 font-normal`} />
              </label>
              <p id="dica-ajuda" className="text-sm text-apagado">Não escreva nome, telefone nem endereço aqui. A igreja lê antes, e só depois o pedido vai para o mural, sem o seu nome.</p>
              {zap}
              {aceite}
              <button className={`${botaoForm} w-full`}>Enviar pedido</button>
              <p className="text-sm text-apagado">Apagamos depois de 3 meses. Veja a <Link href="/privacidade" className="font-semibold underline underline-offset-4">política de privacidade</Link>. Se alguém estiver em perigo, ligue 190 ou 192.</p>
            </form>
          </>
        )}
      </Container>
    </>
  );
}
