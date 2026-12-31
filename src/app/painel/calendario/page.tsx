import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { marcarEvento, decidirEvento, destacarEvento } from "@/lib/acoes/calendario";
import { Container, botaoForm, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { TIPOS_EVENTO, tipoEvento } from "@/lib/eventos";
import { chaveDia, hora } from "@/lib/tempo";
import { TopoPainel } from "@/components/painel/topo";
import { DIAS_SEMANA_CURTO, PRIMEIRO_MES, ULTIMO_MES, gradeDoMes, hojeChave, mesValido, nomeDoMes, somarMes, todosOsMeses } from "@/lib/calendario";

export const metadata: Metadata = { title: "Calendário da igreja" };

type Ev = { id: string; titulo: string; inicio: string; tipo: string; status: string; aguardando_aprovacao: boolean; local: string | null; visibilidade: string; destaque: boolean };
const VIS: Record<string, string> = { grupos: "Só grupos", interno: "Interno" };

const dataLegivel = (k: string) =>
  new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${k}T12:00:00Z`));

export default async function Calendario({ searchParams }: PageProps<"/painel/calendario">) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel/calendario");
  if (!(u.eSecretaria || u.eEditor)) redirect("/painel?sem_permissao=1");
  const sp = await searchParams;
  const mes = mesValido(sp.mes);
  const dia = typeof sp.dia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.dia) && sp.dia.startsWith(mes) ? sp.dia : null;
  const hoje = hojeChave();

  const db = await criarClienteServidor();
  const inicioMes = new Date(`${mes}-01T00:00:00-03:00`).toISOString();
  const fimMes = new Date(`${somarMes(mes, 1)}-01T00:00:00-03:00`).toISOString();
  const [{ data: doMes }, { data: pendentes }, { data: listaGrupos }] = await Promise.all([
    db.from("eventos").select("id, titulo, inicio, tipo, status, aguardando_aprovacao, local, visibilidade, destaque").gte("inicio", inicioMes).lt("inicio", fimMes).neq("status", "arquivado").order("inicio"),
    db.from("eventos").select("id, titulo, inicio, tipo, status, aguardando_aprovacao, local, visibilidade, destaque").eq("aguardando_aprovacao", true).order("inicio").limit(400),
    db.from("grupos").select("id, nome").order("ordem"),
  ]);

  const porDia = new Map<string, Ev[]>();
  for (const e of (doMes ?? []) as Ev[]) {
    const k = chaveDia(e.inicio);
    porDia.set(k, [...(porDia.get(k) ?? []), e]);
  }
  // Pedidos agrupados (uma série semanal vira um item só)
  const grupos = new Map<string, Ev[]>();
  for (const e of (pendentes ?? []) as Ev[]) {
    const k = `${e.titulo}|${hora(e.inicio)}`;
    grupos.set(k, [...(grupos.get(k) ?? []), e]);
  }

  const anterior = somarMes(mes, -1);
  const proximo = somarMes(mes, 1);
  const doDia = dia ? (porDia.get(dia) ?? []) : [];
  const aqui = (extra = "") => `/painel/calendario?mes=${mes}${extra}`;

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo="Calendário da igreja" resumo="Toque num dia para marcar um culto, encontro ou evento." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="roxo" icone="calendario" />
      <p className="mt-4 max-w-2xl text-apagado">
        Vai de dezembro de 2026 até dezembro de 2028.
        {!u.eEditor && " O que você marcar vai para o super admin aprovar antes de aparecer no site."}
      </p>

      {sp.ok === "pendente" && <Aviso tipo="ok">Enviado para aprovação do super admin ({String(sp.n ?? 1)} data(s)). Aparece no site assim que for aprovado.</Aviso>}
      {sp.ok === "marcado" && <Aviso tipo="ok">Marcado na agenda ({String(sp.n ?? 1)} data(s)).</Aviso>}
      {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}

      {grupos.size > 0 && (
        <section className="mt-6 rounded-3xl border-2 border-amarelo bg-amarelo-claro p-4 sm:p-6">
          <h2 className="flex items-center gap-2 font-titulo text-3xl tracking-wide">
            <Icone nome="relogio" className="h-6 w-6" /> {u.eAdmin ? "Esperando a sua aprovação" : "Esperando o super admin aprovar"}
          </h2>
          <ul className="mt-3 space-y-2">
            {[...grupos.values()].map((lista) => {
              const e = lista[0];
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-fundo p-3">
                  <span className="min-w-[12rem] flex-1">
                    <strong className="block leading-snug">{e.titulo}</strong>
                    <span className="text-sm text-apagado">
                      {lista.length > 1 ? `${lista.length} datas, de ${dataLegivel(chaveDia(e.inicio))} a ${dataLegivel(chaveDia(lista[lista.length - 1].inicio))}` : dataLegivel(chaveDia(e.inicio))} · {hora(e.inicio)}
                    </span>
                  </span>
                  {u.eAdmin && (
                    <span className="flex gap-2">
                      {[
                        ["1", "Aprovar", "bg-texto text-fundo"],
                        ["0", "Recusar", "border border-linha"],
                      ].map(([v, r, c]) => (
                        <form key={v} action={decidirEvento}>
                          {lista.map((x) => (
                            <input key={x.id} type="hidden" name="id" value={x.id} />
                          ))}
                          <input type="hidden" name="aprovar" value={v} />
                          <input type="hidden" name="mes" value={mes} />
                          <button className={`min-h-10 rounded-full px-4 text-sm font-semibold ${c}`}>
                            {r}
                            {lista.length > 1 ? ` (${lista.length})` : ""}
                          </button>
                        </form>
                      ))}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {mes > PRIMEIRO_MES ? (
            <Link href={`/painel/calendario?mes=${anterior}`} aria-label="Mês anterior" className="flex h-11 w-11 items-center justify-center rounded-full border border-linha">
              <Icone nome="seta" className="h-5 w-5 rotate-180" />
            </Link>
          ) : (
            <span className="h-11 w-11" />
          )}
          <h2 className="min-w-[11rem] text-center font-titulo text-3xl tracking-wide">{nomeDoMes(mes)}</h2>
          {mes < ULTIMO_MES ? (
            <Link href={`/painel/calendario?mes=${proximo}`} aria-label="Próximo mês" className="flex h-11 w-11 items-center justify-center rounded-full border border-linha">
              <Icone nome="seta" className="h-5 w-5" />
            </Link>
          ) : (
            <span className="h-11 w-11" />
          )}
        </div>
        <form className="flex items-center gap-2">
          <label htmlFor="ir-mes" className="text-sm font-semibold">
            Ir para
          </label>
          <select id="ir-mes" name="mes" defaultValue={mes} className={`${campo} w-auto`}>
            {todosOsMeses().map((m) => (
              <option key={m} value={m}>
                {nomeDoMes(m)}
              </option>
            ))}
          </select>
          <button className="min-h-11 rounded-full border border-linha px-4 text-sm font-semibold">Ir</button>
        </form>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-widest text-apagado sm:gap-2">
        {DIAS_SEMANA_CURTO.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
        {gradeDoMes(mes).map((k, i) => {
          if (!k) return <span key={`v${i}`} />;
          const evs = porDia.get(k) ?? [];
          const passado = k < hoje;
          return (
            <Link
              key={k}
              href={aqui(`&dia=${k}#marcar`)}
              aria-label={`${dataLegivel(k)}${evs.length ? `, ${evs.length} ${evs.length === 1 ? "evento" : "eventos"}` : ""}`}
              className={`flex min-h-16 flex-col rounded-xl border p-1 text-left transition sm:min-h-24 sm:p-2 ${k === dia ? "border-texto ring-2 ring-texto" : "border-linha hover:border-texto"} ${passado ? "bg-suave text-apagado" : ""} ${k === hoje ? "bg-amarelo-claro" : ""}`}
            >
              <span className="text-sm font-bold">{Number(k.slice(8))}</span>
              <span className="mt-0.5 flex flex-col gap-0.5">
                {evs.slice(0, 3).map((e) => (
                  <span
                    key={e.id}
                    className={`truncate rounded px-1 text-[10px] font-semibold leading-4 sm:text-xs ${e.aguardando_aprovacao ? "border border-dashed border-amarelo-escuro bg-amarelo-claro text-amarelo-escuro" : e.status === "publicado" ? tipoEvento(e.tipo).cor : "bg-suave text-apagado"}`}
                  >
                    <span className="hidden sm:inline">{hora(e.inicio)} </span>
                    {e.visibilidade === "interno" ? "Interno: " : ""}{e.titulo}
                  </span>
                ))}
                {evs.length > 3 && <span className="text-[10px] font-semibold text-apagado">+{evs.length - 3}</span>}
              </span>
            </Link>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap gap-3 text-xs text-apagado">
        <span className="inline-flex items-center gap-1">
          <span className="h-3 w-3 rounded border border-dashed border-amarelo-escuro bg-amarelo-claro" /> Esperando aprovação
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-3 w-3 rounded bg-suave" /> Rascunho (não aparece no site)
        </span>
      </p>

      {dia && (
        <section id="marcar" className="mt-8 grid scroll-mt-24 gap-6 rounded-3xl bg-suave p-4 sm:p-6 lg:grid-cols-2">
          <div>
            <h2 className="font-titulo text-3xl capitalize tracking-wide">{dataLegivel(dia)}</h2>
            {!doDia.length ? (
              <p className="mt-2 text-apagado">Nada marcado neste dia.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {doDia.map((e) => (
                  <li key={e.id} className="flex items-stretch gap-2">
                    {e.status === "publicado" && e.visibilidade === "publico" && (
                      <form action={destacarEvento} className="flex">
                        <input type="hidden" name="id" value={e.id} />
                        <input type="hidden" name="dia" value={dia} />
                        <input type="hidden" name="destacar" value={e.destaque ? "0" : "1"} />
                        <button aria-pressed={e.destaque} aria-label={`Destacar ${e.titulo} na página inicial`} className={`grid min-h-12 w-12 place-items-center rounded-2xl ${e.destaque ? "bg-amarelo text-zinc-900 [&_path]:fill-current" : "bg-fundo hover:bg-linha"}`}>
                          <Icone nome="estrela" className="h-6 w-6" />
                        </button>
                      </form>
                    )}
                    <Link href={`/painel/conteudo/eventos/${e.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-fundo p-3">
                      <span className="w-12 shrink-0 font-bold">{hora(e.inicio)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug">{e.titulo}</span>
                        <span className="text-xs text-apagado">
                          {e.aguardando_aprovacao ? "Esperando aprovação" : e.visibilidade !== "publico" ? VIS[e.visibilidade] : e.status !== "publicado" ? "Rascunho" : e.destaque ? "Destaque da página inicial" : "No site"}
                          {e.local ? ` · ${e.local}` : ""}
                        </span>
                      </span>
                      <Icone nome="editar" className="h-4 w-4 text-apagado" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {doDia.some((e) => e.status === "publicado" && e.visibilidade === "publico") && <p className="mt-3 text-sm">Toque na estrela para o evento virar o destaque da página inicial. Só um fica em destaque por vez.</p>}
          </div>

          <form action={marcarEvento} className="space-y-3 rounded-2xl bg-fundo p-4">
            <h3 className="font-bold">Marcar neste dia</h3>
            <input type="hidden" name="dia" value={dia} />
            <label className="block text-sm font-semibold">
              Nome
              <input name="titulo" required maxLength={140} className={`${campo} mt-1`} placeholder="Ex.: Culto de Santa Ceia" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold">
                Começa
                <input type="time" name="hora" required defaultValue="19:30" className={`${campo} mt-1`} />
              </label>
              <label className="block text-sm font-semibold">
                Termina (opcional)
                <input type="time" name="hora_fim" className={`${campo} mt-1`} />
              </label>
            </div>
            <label className="block text-sm font-semibold">
              Tipo
              <select name="tipo" defaultValue="culto" className={`${campo} mt-1`}>
                {Object.entries(TIPOS_EVENTO).map(([v, t]) => (
                  <option key={v} value={v}>
                    {t.rotulo}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Quem vê</legend>
              {[
                ["publico", "Igreja inteira", "Aparece na agenda do site, para todos."],
                ["grupos", "Só alguns grupos", "Ex.: reunião da mídia. Só os integrantes veem e recebem aviso."],
                ["interno", "Interno (controle)", "Só secretaria, pastores, super admin e líderes. Para reservar a data."],
              ].map(([v, t, d]) => (
                <label key={v} className="flex cursor-pointer gap-3 rounded-xl border border-linha p-3 has-[:checked]:border-texto has-[:checked]:bg-suave">
                  <input type="radio" name="visibilidade" value={v} defaultChecked={v === "publico"} className="peer mt-1 h-4 w-4" />
                  <span className="text-sm">
                    <strong className="block">{t}</strong>
                    <span className="text-apagado">{d}</span>
                  </span>
                </label>
              ))}
              <details className="rounded-xl border border-dashed border-linha p-3">
                <summary className="cursor-pointer text-sm font-semibold">Escolher os grupos (para “Só alguns grupos”)</summary>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(listaGrupos ?? []).map((g) => (
                    <label key={g.id} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-linha px-3 text-sm has-[:checked]:border-texto has-[:checked]:bg-texto has-[:checked]:text-fundo">
                      <input type="checkbox" name="grupos_visiveis" value={g.id} className="h-4 w-4" /> {g.nome}
                    </label>
                  ))}
                </div>
              </details>
            </fieldset>
            <label className="block text-sm font-semibold">
              Local (opcional)
              <input name="local" maxLength={200} className={`${campo} mt-1`} placeholder="Na igreja" />
            </label>
            <label className="block text-sm font-semibold">
              Endereço (quando for em outro lugar)
              <input name="endereco" maxLength={300} className={`${campo} mt-1`} placeholder="Rua, número, bairro e cidade" />
            </label>
            <label className="block text-sm font-semibold">
              Detalhes (opcional)
              <textarea name="descricao" rows={3} maxLength={4000} className={`${campo} mt-1`} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold">
                Repetir
                <select name="repetir" defaultValue="nao" className={`${campo} mt-1`}>
                  <option value="nao">Não repetir</option>
                  <option value="semanal">Toda semana</option>
                  <option value="quinzenal">A cada 2 semanas</option>
                  <option value="mensal">Todo mês</option>
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Até
                <input type="date" name="ate" min={dia} max={`${ULTIMO_MES}-31`} className={`${campo} mt-1`} />
              </label>
            </div>
            <button className={`${botaoForm} w-full`}>{u.eEditor ? "Marcar na agenda" : "Enviar para aprovação"}</button>
          </form>
        </section>
      )}
    </Container>
  );
}
