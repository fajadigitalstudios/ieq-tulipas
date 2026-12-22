import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { Container, Vazio, campo } from "@/components/ui";
import { PessoasGrupo } from "@/components/painel/pessoas-grupo";
import { siteUrl } from "@/lib/dados";
import { usuarioAtual } from "@/lib/auth";
import { DIAS_SEMANA_CURTO, PRIMEIRO_MES, ULTIMO_MES, gradeDoMes, hojeChave, mesValido, nomeDoMes, somarMes } from "@/lib/calendario";
import { quandoEscala } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";
import { chaveDia, hora } from "@/lib/tempo";

export const metadata: Metadata = { title: "Escala" };

export default async function Escalas({ searchParams }: PageProps<"/painel/escalas">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel/escalas");
  if (!u.eEditor && !u.gruposEscala.length) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  let q = db.from("grupos").select("id, nome").neq("tipo", "igreja").order("ordem");
  if (!u.eEditor) q = q.in("id", u.gruposEscala);
  const { data: grupos } = await q;
  const g = grupos?.find((x) => x.id === sp.grupo) ?? grupos?.[0];
  if (!g) return <Container className="py-10"><Vazio>Nenhum grupo.</Vazio></Container>;

  const mes = mesValido(sp.mes);
  const hoje = hojeChave();
  const dia = typeof sp.dia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.dia) && sp.dia.startsWith(mes) ? sp.dia : null;
  const proximoMes = somarMes(mes, 1);
  const [{ data: escalas }, { data: eventos }, { data: pessoas }, { data: convite }] = await Promise.all([
    db.from("escalas").select("id, titulo, data, hora, escala_itens(nome)").eq("grupo_id", g.id).gte("data", `${mes}-01`).lt("data", `${proximoMes}-01`).order("data").order("hora"),
    db.from("eventos").select("id, titulo, inicio").eq("status", "publicado").gte("inicio", `${mes}-01T00:00:00-03:00`).lt("inicio", `${proximoMes}-01T00:00:00-03:00`).order("inicio"),
    db.rpc("membros_do_grupo", { p_grupo: g.id }),
    db.rpc("convite_do_grupo", { p_grupo: g.id, p_novo: false }),
  ]);
  const aqui = (m: string, extra = "") => `/painel/escalas?grupo=${g.id}&mes=${m}${extra}`;
  const montar = (d: string, titulo = "", h = "") => `/painel/escalas/montar?grupo=${g.id}&dia=${d}&hora=${encodeURIComponent(h)}&titulo=${encodeURIComponent(titulo)}`;
  const lista = (escalas ?? []).filter((e) => (dia ? e.data === dia : true));
  const seta = "flex h-11 w-11 items-center justify-center rounded-full bg-suave hover:bg-linha";

  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <h1 className="font-titulo text-5xl leading-none tracking-wide">Monte a sua escala</h1>
      <p className="mt-1 text-apagado">Toque num dia, escolha o culto e coloque os nomes.</p>
      <div className="mt-3">
        {sp.apagada && <Aviso tipo="ok">Escala apagada.</Aviso>}
        {typeof sp.falha === "string" && <Aviso tipo="erro">{sp.falha}</Aviso>}
        {sp.erro && <Aviso tipo="erro">Não consegui apagar. Só o líder e o vice-líder do grupo podem.</Aviso>}
      </div>
      {(grupos?.length ?? 0) > 1 ? (
        <form className="mt-4 flex items-end gap-2">
          <input type="hidden" name="mes" value={mes} />
          <label className="min-w-0 flex-1 text-sm font-semibold">
            Grupo
            <select name="grupo" defaultValue={g.id} className={`${campo} mt-1`}>
              {grupos!.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.nome}
                </option>
              ))}
            </select>
          </label>
          <button className="min-h-12 rounded-full bg-suave px-5 font-bold hover:bg-linha">Abrir</button>
        </form>
      ) : (
        <p className="mt-4 text-lg font-bold">{g.nome}</p>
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
      <div aria-hidden className="mt-3 grid grid-cols-7 gap-1 text-center text-sm font-bold text-apagado">
        {DIAS_SEMANA_CURTO.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {gradeDoMes(mes).map((k, i) => {
          if (!k) return <span key={`v${i}`} />;
          const tem = escalas?.some((e) => e.data === k);
          const culto = eventos?.some((e) => chaveDia(e.inicio) === k);
          return (
            <Link
              key={k}
              href={aqui(mes, `&dia=${k}#dia`)}
              aria-current={k === hoje ? "date" : undefined}
              aria-label={`${quandoEscala(k, null)}${tem ? ", escala pronta" : culto ? ", tem culto ou evento" : ""}`}
              className={`flex min-h-12 flex-col items-center justify-center rounded-xl font-bold ${tem ? "bg-texto text-fundo" : culto ? "bg-suave" : "hover:bg-suave"} ${k === dia ? "outline-3 outline-offset-1 outline-texto" : ""} ${k === hoje ? "underline underline-offset-4" : ""}`}
            >
              {Number(k.slice(8))}
            </Link>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span className="flex items-center gap-2"><span aria-hidden className="h-4 w-4 rounded bg-texto" /> Escala pronta</span>
        <span className="flex items-center gap-2"><span aria-hidden className="h-4 w-4 rounded border border-linha bg-suave" /> Culto ou evento sem escala</span>
      </p>

      <section id="dia" className="mt-8 scroll-mt-32">
        <h2 className="font-titulo text-3xl tracking-wide">{dia ? quandoEscala(dia, null) : "Escalas do mês"}</h2>
        {!lista.length && !dia && <p className="mt-2 text-apagado">Nenhuma escala neste mês ainda.</p>}
        <ul className="mt-3 space-y-2">
          {lista.map((e) => (
            <li key={e.id}>
              <Link href={`/painel/escalas/montar?id=${e.id}`} className="flex min-h-16 items-center justify-between gap-3 rounded-3xl rounded-br-lg bg-areia px-5 py-3">
                <span>
                  <span className="block font-bold">{e.titulo}</span>
                  <span className="block text-sm">
                    {quandoEscala(e.data, e.hora)} · {e.escala_itens.filter((i) => i.nome).length} na escala
                  </span>
                </span>
                <span aria-hidden className="text-2xl">›</span>
              </Link>
            </li>
          ))}
          {dia &&
            [...(eventos ?? []).filter((e) => chaveDia(e.inicio) === dia).map((e) => ({ id: e.id, titulo: e.titulo, hora: hora(e.inicio) })), { id: "outro", titulo: "", hora: "" }].map((e) => (
              <li key={e.id}>
                <Link href={montar(dia, e.titulo, e.hora)} className="flex min-h-14 items-center justify-between gap-3 rounded-3xl rounded-br-lg bg-suave px-5 py-3 font-bold hover:bg-linha">
                  {e.titulo ? `Montar para: ${e.titulo}, ${e.hora}` : "Montar para outro horário"}
                  <span aria-hidden className="text-2xl">+</span>
                </Link>
              </li>
            ))}
        </ul>
      </section>

      <PessoasGrupo grupo={g} pessoas={pessoas ?? []} convite={convite ? `${siteUrl()}/convite/grupo/${convite}` : null} />
    </Container>
  );
}
