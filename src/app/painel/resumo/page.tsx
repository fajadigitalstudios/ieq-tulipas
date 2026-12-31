import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/link";
import { Container, Vazio } from "@/components/ui";
import { usuarioAtual } from "@/lib/auth";
import { faltando, quandoEscala, respostasDaEscala } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TopoPainel } from "@/components/painel/topo";
import { chaveDia, horasAtras } from "@/lib/tempo";

export const metadata: Metadata = { title: "Resumo da semana" };

/** O que o pastor precisa saber da semana, numa tela só. */
export default async function Resumo() {
  const u = await usuarioAtual();
  if (!u?.eAdmin) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const semanaPassada = horasAtras(7 * 24);
  const hoje = chaveDia(new Date());
  const daquiSeteDias = chaveDia(horasAtras(-7 * 24));
  const [{ data: visitantes }, { data: fila }, { data: perguntas }, { data: ajudas }, { count: conversas }, { data: escalas }, { data: deste }, { data: doOutro }] = await Promise.all([
    db.from("visitantes").select("quer, atendido, responsavel, criado_em"),
    db.rpc("fila_moderacao"),
    db.rpc("perguntas_para_o_pastor"),
    db.rpc("ajudas_da_equipe"),
    db.from("conversas").select("id", { count: "exact", head: true }).eq("nova_para_igreja", true).neq("status", "encerrada"),
    db.from("escalas").select("id, titulo, data, hora, grupos(nome), escala_itens(funcao, nome, user_id), escala_respostas(user_id, vai)").gte("data", hoje).lte("data", daquiSeteDias).order("data").order("hora"),
    db.rpc("aniversariantes", { p_mes: Number(hoje.slice(5, 7)) }),
    // Na virada do mês a semana pega dois meses
    db.rpc("aniversariantes", { p_mes: Number(daquiSeteDias.slice(5, 7)) }),
  ]);
  const novos = (visitantes ?? []).filter((v) => v.criado_em >= semanaPassada);
  const paraFalar = (visitantes ?? []).filter((v) => !v.atendido);
  const numeros = [
    { href: "/painel/visitantes", rotulo: "Visitantes nos últimos 7 dias", n: novos.length },
    { href: "/painel/visitantes", rotulo: "Aceitaram Jesus nos últimos 7 dias", n: novos.filter((v) => v.quer === "decisao").length },
    { href: "/painel/visitantes", rotulo: "Pessoas esperando contato", n: paraFalar.length },
    { href: "/painel/visitantes", rotulo: "Sem ninguém para cuidar", n: paraFalar.filter((v) => !v.responsavel).length },
    { href: "/painel/moderacao", rotulo: "Orações e testemunhos para ler", n: (fila ?? []).filter((f) => f.status === "pendente" || f.pedido_retirada).length },
    { href: "/painel/perguntas", rotulo: "Perguntas sem resposta", n: (perguntas ?? []).filter((p) => !p.respondida).length },
    { href: "/painel/mensagens", rotulo: "Conversas esperando resposta", n: conversas ?? 0 },
    { href: "/painel/ajuda", rotulo: "Pedidos de ajuda em aberto", n: (ajudas ?? []).filter((a) => a.situacao !== "resolvida").length },
  ];
  const problemas = (escalas ?? [])
    .map((e) => ({ ...e, vagas: faltando(e.escala_itens), naoPodem: respostasDaEscala(e.escala_itens, e.escala_respostas).naoPodem }))
    .filter((e) => e.vagas || e.naoPodem.length);
  const dias = Array.from({ length: 7 }, (_, i) => chaveDia(horasAtras(-24 * i)).slice(5));
  const mesDia = (mes: string, dia: number) => `${mes}-${String(dia).padStart(2, "0")}`;
  const mesAtual = hoje.slice(5, 7);
  const outroMes = daquiSeteDias.slice(5, 7);
  const festa = [...(deste ?? []).map((a) => ({ ...a, chave: mesDia(mesAtual, a.dia) })), ...(outroMes === mesAtual ? [] : (doOutro ?? []).map((a) => ({ ...a, chave: mesDia(outroMes, a.dia) })))]
    .filter((a) => dias.includes(a.chave))
    .sort((a, b) => dias.indexOf(a.chave) - dias.indexOf(b.chave));
  const titulo = "font-titulo text-3xl leading-none tracking-wide";
  return (
    <Container className="max-w-3xl py-6 sm:py-10 sm:py-10">
      <TopoPainel titulo="Resumo da semana" resumo="Toque numa linha para abrir. Só os pastores com acesso de super admin veem esta página." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="areia" icone="lista" />
      <ul className="mt-6 divide-y divide-linha">
        {numeros.map((x) => (
          <li key={x.rotulo}>
            <Link href={x.href} className="flex min-h-14 items-center justify-between gap-4 py-2 hover:bg-suave">
              <span className="font-semibold">{x.rotulo}</span>
              <span className={`font-titulo text-4xl leading-none ${x.n ? "" : "text-apagado"}`}>{x.n}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section aria-labelledby="escalas" className="mt-10">
        <h2 id="escalas" className={titulo}>Escalas com falta</h2>
        {problemas.length ? (
          <ul className="mt-3 space-y-3">
            {problemas.map((e) => (
              <li key={e.id} className="rounded-3xl rounded-br-lg bg-suave p-4">
                <p className="font-bold">{e.grupos?.nome}: {e.titulo}</p>
                <p className="first-letter:uppercase">{quandoEscala(e.data, e.hora)}</p>
                {!!e.vagas && <p>{e.vagas === 1 ? "1 função sem ninguém" : `${e.vagas} funções sem ninguém`}</p>}
                {!!e.naoPodem.length && <p className="break-words">Avisou que não pode: {e.naoPodem.join(", ")}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3"><Vazio>{escalas?.length ? "Nenhuma falta nas escalas dos próximos 7 dias." : "Nenhuma escala montada para os próximos 7 dias."}</Vazio></div>
        )}
      </section>
      <section aria-labelledby="festa" className="mt-10">
        <h2 id="festa" className={titulo}>Aniversários nos próximos 7 dias</h2>
        {festa.length ? <ul className="mt-3 divide-y divide-linha">{festa.map((a, i) => <li key={i} className="flex gap-4 py-2"><span className="w-14 shrink-0 font-bold">{a.chave.split("-").reverse().join("/")}</span><span className="min-w-0 break-words">{a.nome}</span></li>)}</ul> : <div className="mt-3"><Vazio>Nenhum aniversário nesta semana.</Vazio></div>}
      </section>
    </Container>
  );
}
