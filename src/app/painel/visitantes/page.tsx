import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Container, Selo, Vazio } from "@/components/ui";
import { apagarVisitante, marcarVisitante } from "@/lib/acoes/visitantes";
import { usuarioAtual } from "@/lib/auth";
import { linkWhatsapp } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";
import { QUER } from "@/lib/visitantes";

export const metadata: Metadata = { title: "Visitantes" };

export default async function Visitantes() {
  const u = await usuarioAtual();
  if (!u?.eSecretaria) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const { data: lista } = await db.from("visitantes").select("*").order("atendido").order("criado_em", { ascending: false }).limit(200);
  const dia = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "2-digit", month: "2-digit" });
  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <h1 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Visitantes</h1>
      <p className="mt-2">Quem deixou o cartão. Chame no WhatsApp e marque quando já tiver falado. Cada cartão some sozinho depois de 6 meses.</p>
      <div className="mt-6 space-y-3">
        {!lista?.length && <Vazio>Nenhum cartão ainda. Imprima o QR “Cartão do visitante” e deixe na entrada.</Vazio>}
        {lista?.map((v) => (
          <section key={v.id} aria-label={v.nome} className="rounded-3xl rounded-br-lg bg-suave p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="break-words text-lg font-bold">{v.nome}</h2>
              {v.atendido && <Selo cor="verde">já falamos</Selo>}
            </div>
            <p>{QUER[v.quer as keyof typeof QUER]}</p>
            <p className="text-sm">Veio {dia.format(new Date(v.criado_em))}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <a href={linkWhatsapp(v.telefone, `Olá, ${v.nome.split(" ")[0]}! Aqui é da IEQ Tulipas. Foi muito bom receber você!`)!} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-full bg-texto px-5 font-bold text-fundo">
                Chamar no WhatsApp
              </a>
              <form action={marcarVisitante}>
                <input type="hidden" name="id" value={v.id} />
                <input type="hidden" name="atendido" value={v.atendido ? "0" : "1"} />
                <button className="min-h-12 rounded-full border-2 border-texto px-5 font-bold">{v.atendido ? "Voltar para pendente" : "Já falamos"}</button>
              </form>
              <form action={apagarVisitante}>
                <input type="hidden" name="id" value={v.id} />
                <BotaoConfirmar pergunta={`Apagar o cartão de ${v.nome}? Não dá para desfazer.`} className="min-h-12 px-2 font-semibold underline underline-offset-4">Apagar</BotaoConfirmar>
              </form>
            </div>
          </section>
        ))}
      </div>
    </Container>
  );
}
