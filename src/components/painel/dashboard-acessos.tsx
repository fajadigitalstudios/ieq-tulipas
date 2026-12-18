import Link from "next/link";
import { Icone } from "@/components/icone";
import { AtualizarSozinho, Barras, Bloco, Colunas, MapaHoras } from "@/components/painel/graficos-acessos";
import { APARELHOS, PERIODOS, SECOES, juntarOrigens, nomeSecao, type ResumoAcessos } from "@/lib/acessos";

type Filtros = { dias: string; secao: string | null; aparelho: string | null };
const num = (n: number) => n.toLocaleString("pt-BR");

function Numero({ rotulo, valor, antes, comparar }: { rotulo: string; valor: string; antes?: [number, number]; comparar?: boolean }) {
  const dif = comparar && antes && antes[1] > 0 ? Math.round(((antes[0] - antes[1]) / antes[1]) * 100) : null;
  return (
    <div className="rounded-2xl border border-linha bg-fundo p-4">
      <p className="text-sm text-apagado">{rotulo}</p>
      <p className="mt-1 text-3xl font-semibold leading-none">{valor}</p>
      {dif !== null && <p className="mt-2 text-xs text-apagado">{dif === 0 ? "igual ao período anterior" : `${dif > 0 ? "▲" : "▼"} ${Math.abs(dif)}% ${dif > 0 ? "a mais" : "a menos"} que antes`}</p>}
    </div>
  );
}

/** Painel de acessos: filtros em cima, números, gráficos. Tocar numa parte do site ou aparelho filtra tudo. */
export function DashboardAcessos({ r, filtros, base = "/painel/acessos" }: { r: ResumoAcessos; filtros: Filtros; base?: string }) {
  const url = (m: Partial<Filtros>) => {
    const f = { ...filtros, ...m };
    const p = new URLSearchParams({ dias: f.dias });
    if (f.secao) p.set("secao", f.secao);
    if (f.aparelho) p.set("aparelho", f.aparelho);
    return `${base}?${p}`;
  };
  const dias = Number(filtros.dias);
  const inicio = r.primeiro ? new Date(r.primeiro) : null;
  // Só compara quando o período anterior inteiro já estava sendo contado
  const comparar = !!r.por_dia.length && !!inicio && inicio.getTime() <= new Date(`${r.por_dia[0].d}T00:00:00-03:00`).getTime() - dias * 86_400_000;
  const desde = inicio?.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "numeric", month: "long", year: "numeric" });
  const lider = r.secoes[0];
  const totalSecoes = r.secoes.reduce((s, x) => s + x.n, 0);

  const colunas =
    dias === 1
      ? Array.from({ length: 24 }, (_, h) => ({ chave: String(h), rotulo: `${h}h`, longo: `das ${h}h às ${h + 1}h`, n: r.horas.filter((x) => x.h === h).reduce((s, x) => s + x.n, 0) }))
      : r.por_dia.map((x) => {
          const [a, m, d] = x.d.split("-").map(Number);
          const longo = new Date(Date.UTC(a, m - 1, d)).toLocaleDateString("pt-BR", { timeZone: "UTC", weekday: "short", day: "2-digit", month: "2-digit" });
          return { chave: x.d, rotulo: `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`, longo, n: x.n, v: x.v };
        });

  return (
    <>
      <AtualizarSozinho />
      <div className="flex flex-wrap items-center gap-2">
        <nav aria-label="Período" className="flex rounded-full border border-linha p-1">
          {PERIODOS.map(([v, nome]) => (
            <Link key={v} href={url({ dias: v })} scroll={false} aria-current={filtros.dias === v ? "true" : undefined} className={`grid min-h-10 place-items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold sm:px-4 ${filtros.dias === v ? "bg-texto text-fundo" : "hover:bg-suave"}`}>
              {nome}
            </Link>
          ))}
        </nav>
        {filtros.secao && (
          <Link href={url({ secao: null })} scroll={false} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-azul-claro px-4 text-sm font-semibold" aria-label={`Tirar o filtro ${nomeSecao(filtros.secao)}`}>
            {nomeSecao(filtros.secao)} <Icone nome="fechar" className="h-4 w-4" />
          </Link>
        )}
        {filtros.aparelho && (
          <Link href={url({ aparelho: null })} scroll={false} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-azul-claro px-4 text-sm font-semibold" aria-label={`Tirar o filtro ${APARELHOS[filtros.aparelho]?.nome}`}>
            {APARELHOS[filtros.aparelho]?.nome} <Icone nome="fechar" className="h-4 w-4" />
          </Link>
        )}
      </div>

      {!r.primeiro ? (
        <p className="mt-6 rounded-2xl bg-suave p-5 text-apagado">A contagem acabou de começar. Assim que alguém abrir o site, os números aparecem aqui.</p>
      ) : (
        <div className="mt-5 space-y-3 sm:space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Numero rotulo="Páginas abertas" valor={num(r.acessos)} antes={[r.acessos, r.antes.acessos]} comparar={comparar} />
            <Numero rotulo="Pessoas" valor={num(r.visitantes)} antes={[r.visitantes, r.antes.visitantes]} comparar={comparar} />
            <Numero rotulo="Páginas por visita" valor={r.visitas ? (r.paginas_com_visita / r.visitas).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "—"} />
            <Numero rotulo="No site agora" valor={num(r.agora)} />
          </div>

          <div className="grid gap-3 sm:gap-4 lg:grid-cols-5">
            <Bloco className="lg:col-span-3" titulo={dias === 1 ? "Acessos de hoje, por hora" : "Acessos por dia"}>
              <Colunas key={filtros.dias} dados={colunas} tabela={dias === 1 ? "Hora" : "Dia"} />
            </Bloco>
            <Bloco className="lg:col-span-2" titulo="Que dia e hora mais acessam" texto="Quanto mais forte o azul, mais gente.">
              <MapaHoras dados={r.horas} />
            </Bloco>
          </div>

          <div className="grid items-start gap-3 sm:gap-4 lg:grid-cols-2">
            <Bloco titulo="Partes mais acessadas do site" texto={lider ? `${nomeSecao(lider.id)} tem ${Math.round((lider.n / totalSecoes) * 100)}% dos acessos. Toque numa parte para ver só ela.` : undefined}>
              <Barras dados={r.secoes.map((s) => ({ chave: s.id, nome: nomeSecao(s.id), icone: SECOES[s.id]?.icone ?? "lista", n: s.n, ativa: filtros.secao === s.id, href: url({ secao: filtros.secao === s.id ? null : s.id }) }))} />
            </Bloco>
            <div className="min-w-0 space-y-3 sm:space-y-4">
              <Bloco titulo="Aparelho" texto="Toque para filtrar.">
                <Barras dados={r.aparelhos.map((a) => ({ chave: a.id, nome: APARELHOS[a.id]?.nome ?? a.id, icone: APARELHOS[a.id]?.icone, n: a.n, ativa: filtros.aparelho === a.id, href: url({ aparelho: filtros.aparelho === a.id ? null : a.id }) }))} />
              </Bloco>
              <Bloco titulo="De onde chegam" texto="Por onde a visita começou.">
                <Barras dados={juntarOrigens(r.origens).map((o) => ({ chave: o.nome, nome: o.nome, n: o.n }))} />
              </Bloco>
            </div>
          </div>

          <Bloco titulo="Páginas mais abertas" texto={filtros.secao ? `Só em ${nomeSecao(filtros.secao)}.` : "As 15 primeiras."}>
            {r.paginas.length ? (
              <table className="w-full text-left text-sm">
                <thead className="text-apagado">
                  <tr><th className="pb-2 font-semibold">Página</th><th className="pb-2 pl-3 text-right font-semibold">Acessos</th><th className="pb-2 pl-3 text-right font-semibold">Pessoas</th></tr>
                </thead>
                <tbody>
                  {r.paginas.map((p) => (
                    <tr key={p.caminho} className="border-t border-linha">
                      <td className="py-2">
                        <a href={p.caminho} target="_blank" rel="noopener" className="font-semibold hover:underline">{p.titulo ?? (p.caminho === "/" ? "Página inicial" : p.caminho)}</a>
                        <span className="block break-all text-xs text-apagado">{p.caminho}</span>
                      </td>
                      <td className="pl-3 text-right align-top tabular-nums leading-9">{num(p.n)}</td>
                      <td className="pl-3 text-right align-top tabular-nums leading-9">{p.v ? num(p.v) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-apagado">Nada neste período.</p>
            )}
          </Bloco>

          <p className="text-sm text-apagado">
            Contando desde {desde}. A contagem é anônima: não guarda nome, conta nem e-mail. Cada aparelho conta como uma pessoa. Na Área Kids só se contam as páginas. O painel da equipe não entra.
          </p>
        </div>
      )}
    </>
  );
}
