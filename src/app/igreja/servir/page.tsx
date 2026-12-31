import type { Metadata } from "next";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { Botao, Container, TopoPagina, botaoForm, campo } from "@/components/ui";
import { demonstrarInteresse } from "@/lib/acoes/participacao";
import { usuarioAtual } from "@/lib/auth";
import { iconeDoGrupo } from "@/lib/grupos";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Quero servir", description: "Escolha um ministério da IEQ Tulipas e avise a liderança que você quer servir." };

export default async function QueroServir({ searchParams }: PageProps<"/igreja/servir">) {
  const { ok, erro } = await searchParams;
  const db = await criarClienteServidor();
  const [u, { data: ministerios }] = await Promise.all([
    usuarioAtual(),
    db.from("grupos").select("id, nome, proposito, tipo, icone").eq("tipo", "ministerio").eq("status", "publicado").order("ordem"),
  ]);
  return (
    <>
      <TopoPagina estreito cor="roxo" icone="coracao" titulo="Quero servir" resumo="Escolha onde você quer ajudar. A liderança conversa com você antes de começar." voltar={{ href: "/igreja/grupos", rotulo: "Grupos e ministérios" }} />
      <Container className="max-w-xl py-8">
        {ok && <Aviso tipo="ok">Recebemos! A liderança do ministério vai falar com você.</Aviso>}
        {erro && <Aviso tipo="erro">{erro === "ja" ? "Você já avisou este ministério. A liderança vai falar com você." : "Não consegui enviar agora. Tente de novo."}</Aviso>}
        <form action={demonstrarInteresse} className="space-y-5">
          <input type="hidden" name="servir" value="1" />
          <fieldset>
            <legend className="mb-3 font-titulo text-3xl leading-none tracking-wide">Onde você quer servir?</legend>
            <div className="grid gap-2">
              {ministerios?.map((m) => (
                <label key={m.id} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 border-linha px-4 py-2 has-checked:border-texto has-checked:bg-suave">
                  <input type="radio" name="grupo_id" value={m.id} required className="h-5 w-5 shrink-0 accent-vermelho" />
                  <Icone nome={iconeDoGrupo(m)} className="h-7 w-7 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-bold leading-tight">{m.nome}</span>
                    {m.proposito && <span className="block text-sm">{m.proposito}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {u ? (
            <>
              <label className="block font-semibold">
                Seu WhatsApp ou e-mail
                <input name="contato" required maxLength={200} className={`${campo} mt-1 font-normal`} />
              </label>
              <label className="block font-semibold">
                O que você sabe fazer e quando pode (opcional)
                <textarea name="mensagem" rows={3} maxLength={900} className={`${campo} mt-1 font-normal`} />
              </label>
              <button className={`${botaoForm} w-full`}>Avisar a liderança</button>
              <p className="text-sm text-apagado">Só a liderança deste ministério e a equipe do site veem o seu contato.</p>
            </>
          ) : (
            <div className="rounded-3xl rounded-br-lg bg-suave p-5">
              <p>Entre na sua conta para avisar a liderança.</p>
              <Botao href="/entrar?voltar=/igreja/servir" className="mt-4 w-full">Entrar</Botao>
            </div>
          )}
        </form>
      </Container>
    </>
  );
}
