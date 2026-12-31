import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { Container, Selo, Vazio } from "@/components/ui";
import { EscolherGrupo } from "@/components/painel/escolher-grupo";
import { PessoasGrupo } from "@/components/painel/pessoas-grupo";
import { siteUrl } from "@/lib/dados";
import { usuarioAtual } from "@/lib/auth";
import { PRIMEIRO_MES, ULTIMO_MES, hojeChave, mesValido, nomeDoMes, somarMes } from "@/lib/calendario";
import { cultosComEscala, faltando, juntarFuncoes, respostasDaEscala } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TopoPainel } from "@/components/painel/topo";
import { chaveDia, hora, partesData } from "@/lib/tempo";

export const metadata: Metadata = { title: "Escala" };

export default async function Escalas({ searchParams }: PageProps<"/painel/escalas">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel/escalas");
  if (!u.eAdmin && !u.gruposEscala.length) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  let q = db.from("grupos").select("id, nome").neq("tipo", "igreja").order("ordem");
  if (!u.eAdmin) q = q.in("id", u.gruposEscala);
  const { data: grupos } = await q;
  const g = grupos?.find((x) => x.id === sp.grupo) ?? grupos?.[0];
  if (!g) return <Container className="py-6 sm:py-10"><Vazio>Nenhum grupo.</Vazio></Container>;

  const mes = mesValido(sp.mes);
  const hoje = hojeChave();
  const proximoMes = somarMes(mes, 1);
  const [{ data: escalas }, { data: eventos }, { data: pessoas }, { data: convite }, { data: pedidos }] = await Promise.all([
    db.from("escalas").select("id, titulo, data, hora, escala_itens(funcao, nome, user_id), escala_respostas(user_id, vai)").eq("grupo_id", g.id).gte("data", `${mes}-01`).lt("data", `${proximoMes}-01`).order("data").order("hora"),
    db.from("eventos").select("id, titulo, inicio").eq("status", "publicado").gte("inicio", `${mes}-01T00:00:00-03:00`).lt("inicio", `${proximoMes}-01T00:00:00-03:00`).order("inicio"),
    db.rpc("membros_do_grupo", { p_grupo: g.id }),
    db.rpc("convite_do_grupo", { p_grupo: g.id, p_novo: false }),
    db.rpc("pedidos_do_grupo", { p_grupo: g.id }),
  ]);
  const aqui = (m: string, extra = "") => `/painel/escalas?grupo=${g.id}&mes=${m}${extra}`;
  const lista = cultosComEscala((eventos ?? []).map((e) => ({ id: e.id, titulo: e.titulo, data: chaveDia(e.inicio), hora: hora(e.inicio) })), escalas ?? []);
  const passados = lista.filter((x) => x.data < hoje);
  const proximos = lista.filter((x) => x.data >= hoje);
  const prontos = proximos.filter((x) => x.escala?.escala_itens.length && !faltando(x.escala.escala_itens)).length;
  const seta = "flex h-11 w-11 items-center justify-center rounded-full bg-suave hover:bg-linha";

  return (
    <Container className="max-w-3xl py-6 sm:py-10 sm:py-10">
      <TopoPainel titulo="Escala" resumo="Toque num culto e escolha as pessoas." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="amarelo" icone="check">
        {!!proximos.length && (
          <p className="mt-4 text-lg font-bold">
            {prontos} de {proximos.length} {proximos.length === 1 ? "culto pronto" : "cultos prontos"} em {nomeDoMes(mes).split(" ")[0].toLowerCase()}
            <span aria-hidden className="mt-2 flex gap-1">
              {proximos.map((x, i) => <span key={x.chave} className={`h-2.5 flex-1 rounded-full ${i < prontos ? "bg-zinc-900" : "bg-black/20"}`} />)}
            </span>
          </p>
        )}
      </TopoPainel>
      <div className="mt-3">
        {sp.apagada && <Aviso tipo="ok">Escala apagada.</Aviso>}
        {typeof sp.falha === "string" && <Aviso tipo="erro">{sp.falha}</Aviso>}
        {sp.erro && <Aviso tipo="erro">Não consegui apagar. Só o líder e o vice-líder do grupo podem.</Aviso>}
      </div>
      {(grupos?.length ?? 0) > 1 ? (
        <EscolherGrupo grupos={grupos!} atual={g.id} mes={mes} />
      ) : (
        <p className="mt-4 text-lg font-bold">{g.nome}</p>
      )}

      {!!pedidos?.length && (
        <a href="#pessoas" className="mt-4 flex min-h-12 items-center gap-3 rounded-3xl rounded-br-lg bg-amarelo px-5 py-3 font-bold text-zinc-900">
          {pedidos.length === 1 ? `${pedidos[0].nome} quer entrar no grupo` : `${pedidos.length} pessoas querem entrar no grupo`}
        </a>
      )}

      <div className="mt-6 flex items-center justify-between">
        {mes > PRIMEIRO_MES ? (
          <Link href={aqui(somarMes(mes, -1))} aria-label="Mês anterior" className={seta}>
            <Icone nome="seta" className="h-5 w-5 rotate-180" />
          </Link>
        ) : (
          <span className="h-11 w-11" />
        )}
        <h2 className="font-titulo text-3xl tracking-wide">{nomeDoMes(mes)}</h2>
        {mes < ULTIMO_MES ? (
          <Link href={aqui(proximoMes)} aria-label="Próximo mês" className={seta}>
            <Icone nome="seta" className="h-5 w-5" />
          </Link>
        ) : (
          <span className="h-11 w-11" />
        )}
      </div>
      {proximos.length ? <Lista itens={proximos} grupo={g.id} /> : <p className="mt-4 rounded-3xl rounded-br-lg bg-suave p-5 text-apagado">{lista.length ? "Os cultos deste mês já passaram. Toque na seta para ir ao próximo mês." : "Nenhum culto na agenda deste mês."}</p>}
      <Link href={`/painel/escalas/montar?grupo=${g.id}&dia=${mes === hoje.slice(0, 7) ? hoje : `${mes}-01`}`} className="mt-3 flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-texto px-5 font-bold">
        <Icone nome="mais" className="h-5 w-5" /> Escala de outro dia
      </Link>
      {!!passados.length && (
        <details className="mt-5">
          <summary className="min-h-11 cursor-pointer content-center font-semibold">Já passaram ({passados.length})</summary>
          <Lista itens={passados} grupo={g.id} />
        </details>
      )}

      <PessoasGrupo pedidos={pedidos ?? []} grupo={g} pessoas={pessoas ?? []} convite={convite ? `${siteUrl()}/convite/grupo/${convite}` : null} />
    </Container>
  );
}

type Item = ReturnType<typeof cultosComEscala<{ id: string; titulo: string; data: string; hora: string | null; escala_itens: { funcao: string; nome: string; user_id: string | null }[]; escala_respostas: { user_id: string; vai: boolean }[] }>>[number];

function Lista({ itens, grupo }: { itens: Item[]; grupo: string }) {
  return (
    <ul className="mt-4 space-y-2">
      {itens.map(({ chave, titulo, data, hora: h, escala }) => {
        const d = partesData(`${data}T12:00:00-03:00`);
        const falta = escala ? faltando(escala.escala_itens) : 0;
        const nomes = escala ? juntarFuncoes(escala.escala_itens).flatMap(([, n]) => n) : [];
        const { naoPodem, semResposta } = respostasDaEscala(escala?.escala_itens ?? [], escala?.escala_respostas ?? []);
        return (
          <li key={chave}>
            <Link
              href={escala ? `/painel/escalas/montar?id=${escala.id}` : `/painel/escalas/montar?${new URLSearchParams({ grupo, dia: data, hora: h ?? "", titulo })}`}
              className="flex min-h-20 items-center gap-3 rounded-3xl rounded-br-lg bg-suave p-3 transition hover:bg-linha active:scale-[0.98]"
            >
              <span className="grid h-16 w-14 shrink-0 content-center rounded-2xl bg-texto text-center text-fundo">
                <span className="text-xs font-bold uppercase">{d.semana}</span>
                <span className="font-titulo text-3xl leading-none">{d.dia}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-snug">
                  {titulo}
                  {h && <span className="font-normal"> · {h.slice(0, 5).replace(":", "h")}</span>}
                </span>
                {!!nomes.length && <span className="block truncate text-sm">{nomes.join(", ")}</span>}
                <span className="mt-1 flex flex-wrap gap-1">
                  {!!naoPodem.length && <Selo cor="vermelho">{naoPodem.length === 1 ? `${naoPodem[0]} não pode ir` : `${naoPodem.length} pessoas não podem ir`}</Selo>}
                  <Selo cor={!escala ? "zinc" : falta || !nomes.length ? "amarelo" : "verde"}>{!escala ? "Sem escala" : falta ? `Falta gente em ${falta} ${falta === 1 ? "função" : "funções"}` : nomes.length ? "Pronta" : "Falta gente"}</Selo>
                  {!!semResposta && data >= hojeChave() && <Selo>{semResposta === 1 ? "Falta 1 responder" : `Faltam ${semResposta} responderem`}</Selo>}
                </span>
              </span>
              <span aria-hidden className="pr-1 text-2xl">›</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
