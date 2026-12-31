import type { Metadata } from "next";
import Link from "@/components/link";
import { Aviso } from "@/components/aviso";
import { Botao, Container, TopoPagina, botaoForm, campo } from "@/components/ui";
import { deixarCartao } from "@/lib/acoes/visitantes";
import { QUER } from "@/lib/visitantes";

export const metadata: Metadata = { title: "Cartão do visitante", description: "Visitou a IEQ Tulipas? Deixe seu nome e WhatsApp e a igreja fala com você." };

/** Cartão de papel da recepção, só que no celular. Sem conta. */
export default async function Visitante({ searchParams }: PageProps<"/visitante">) {
  const { ok, erro } = await searchParams;
  return (
    <>
      <TopoPagina estreito cor="amarelo" icone="ola" titulo="Cartão do visitante" resumo="Que bom ter você aqui! Deixe seu contato e a igreja fala com você." />
      <Container className="max-w-xl py-8">
        {ok ? (
          <>
            <Aviso tipo="ok">Recebemos o seu cartão. Alguém da igreja vai chamar você no WhatsApp.</Aviso>
            <div className="mt-6 grid gap-3">
              <Botao href="/sou-novo">Conhecer a igreja</Botao>
              <Botao href="/hoje" variante="contorno">Ver o culto de hoje</Botao>
            </div>
          </>
        ) : (
          <form action={deixarCartao} className="space-y-5">
            {erro && <Aviso tipo="erro">{erro === "dados" ? "Confira o nome, o WhatsApp com DDD e a autorização." : "Não consegui enviar agora. Tente de novo ou fale com a equipe de boas-vindas."}</Aviso>}
            <label className="block font-semibold">
              Seu nome
              <input name="nome" required minLength={2} maxLength={80} autoComplete="name" className={`${campo} mt-1 font-normal`} />
            </label>
            <label className="block font-semibold">
              WhatsApp com DDD
              <input name="telefone" type="tel" inputMode="tel" required minLength={10} maxLength={20} autoComplete="tel-national" className={`${campo} mt-1 font-normal`} />
            </label>
            <fieldset>
              <legend className="font-semibold">O que você gostaria?</legend>
              <div className="mt-2 space-y-2">
                {Object.entries(QUER).map(([v, r], i) => (
                  <label key={v} className="flex min-h-12 items-center gap-3 rounded-2xl bg-suave px-4">
                    <input type="radio" name="quer" value={v} defaultChecked={!i} className="h-5 w-5 shrink-0" /> {r}
                  </label>
                ))}
              </div>
            </fieldset>
            <div hidden>
              <input name="site" tabIndex={-1} autoComplete="off" aria-label="Deixe em branco" />
            </div>
            <label className="flex items-start gap-3">
              <input type="checkbox" name="aceito" required className="mt-1 h-5 w-5 shrink-0" />
              <span>Tenho 18 anos ou mais e autorizo a igreja a guardar meu contato para falar comigo.</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" name="telao" className="mt-1 h-5 w-5 shrink-0" />
              <span>Podem mostrar meu nome no telão do culto (se você quiser).</span>
            </label>
            <p className="text-sm text-apagado">
              Só os pastores e a secretaria leem o seu contato. Apagamos depois de 6 meses. Veja a <Link href="/privacidade" className="font-semibold underline underline-offset-4">política de privacidade</Link>.
            </p>
            <button className={`${botaoForm} w-full`}>Enviar meu cartão</button>
          </form>
        )}
      </Container>
    </>
  );
}
