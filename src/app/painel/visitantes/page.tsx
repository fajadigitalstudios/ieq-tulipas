import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Container, Selo, Vazio, botaoForm, campo } from "@/components/ui";
import { acompanharVisitante, anotarPessoa, apagarVisitante, marcarVisitante } from "@/lib/acoes/visitantes";
import { usuarioAtual } from "@/lib/auth";
import { linkWhatsapp } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TopoPainel } from "@/components/painel/topo";
import { QUER } from "@/lib/visitantes";

export const metadata: Metadata = { title: "Visitantes" };

const DA_EQUIPE: Record<keyof typeof QUER, string> = { ...QUER, decisao: "Aceitou Jesus" };

export default async function Visitantes({ searchParams }: PageProps<"/painel/visitantes">) {
  const { ok, erro } = await searchParams;
  const u = await usuarioAtual();
  if (!u?.eSecretaria) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const { data: lista } = await db.from("visitantes").select("*").order("atendido").order("criado_em", { ascending: false }).limit(200);
  const dia = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "2-digit", month: "2-digit" });
  return (
    <Container className="max-w-3xl py-6 sm:py-10 sm:py-10">
      <TopoPainel titulo="Visitantes" resumo="Escolha quem cuida de cada pessoa, chame no WhatsApp e anote o próximo passo. Cada cartão some sozinho depois de 6 meses." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="vermelho" icone="coracao" />
      {ok && <div className="mt-4"><Aviso tipo="ok">Salvo.</Aviso></div>}
      {erro && <div className="mt-4"><Aviso tipo="erro">Não consegui salvar. Confira o nome, o WhatsApp com DDD e a autorização.</Aviso></div>}
      <details className="mt-5 rounded-3xl rounded-br-lg bg-areia p-5">
        <summary className="min-h-11 cursor-pointer content-center font-bold">Anotar uma pessoa</summary>
        <form action={anotarPessoa} className="mt-3 space-y-4">
          <label className="block font-semibold">Nome<input name="nome" required minLength={2} maxLength={80} autoComplete="off" className={`${campo} mt-1 font-normal`} /></label>
          <label className="block font-semibold">WhatsApp com DDD<input name="telefone" type="tel" inputMode="tel" required minLength={10} maxLength={20} autoComplete="off" className={`${campo} mt-1 font-normal`} /></label>
          <label className="block font-semibold">
            O que aconteceu
            <select name="quer" defaultValue="decisao" className={`${campo} mt-1 font-normal`}>
              {Object.entries(DA_EQUIPE).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
          </label>
          <label className="flex items-start gap-3"><input type="checkbox" name="aceito" required className="mt-1 h-5 w-5 shrink-0" /><span>A pessoa tem 18 anos ou mais e autorizou guardar o contato.</span></label>
          <button className={botaoForm}>Anotar</button>
        </form>
      </details>
      <div className="mt-6 space-y-3">
        {!lista?.length && <Vazio>Nenhum cartão ainda. Imprima o QR “Cartão do visitante” e deixe na entrada.</Vazio>}
        {lista?.map((v) => (
          <section key={v.id} aria-label={v.nome} className="rounded-3xl rounded-br-lg bg-suave p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="break-words text-lg font-bold">{v.nome}</h2>
              {v.atendido && <Selo cor="verde">já falamos</Selo>}
            </div>
            <p>{DA_EQUIPE[v.quer as keyof typeof QUER]}</p>
            <p className="text-sm">Veio {dia.format(new Date(v.criado_em))}</p>
            {(v.responsavel || v.proximo) && (
              <p className="mt-2 break-words">
                {v.responsavel && <span className="block"><strong>Quem cuida:</strong> {v.responsavel}</span>}
                {v.proximo && <span className="block"><strong>Próximo passo:</strong> {v.proximo}</span>}
              </p>
            )}
            <details>
              <summary className="min-h-11 cursor-pointer list-none content-center font-semibold underline underline-offset-4 [&::-webkit-details-marker]:hidden">{v.responsavel || v.proximo ? "Mudar" : "Escolher quem cuida"}<span className="sr-only">: {v.nome}</span></summary>
              <form action={acompanharVisitante} className="grid gap-3 pb-2 sm:grid-cols-2">
                <input type="hidden" name="id" value={v.id} />
                <label className="font-semibold">Quem vai cuidar<input name="responsavel" defaultValue={v.responsavel ?? ""} maxLength={80} autoComplete="off" className={`${campo} mt-1 font-normal`} /></label>
                <label className="font-semibold">Próximo passo<input name="proximo" defaultValue={v.proximo ?? ""} maxLength={300} autoComplete="off" className={`${campo} mt-1 font-normal`} /></label>
                <button className={`${botaoForm} justify-self-start`}>Salvar</button>
              </form>
            </details>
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
