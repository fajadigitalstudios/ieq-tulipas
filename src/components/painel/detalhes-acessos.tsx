import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { Bloco } from "@/components/painel/graficos-acessos";
import { APARELHOS, SECOES, areaDoCursoNoPainel, juntarOrigens, nomeSecao, tempoCurto, type AcessoCurso, type AcessoPagina, type AcessoVisita } from "@/lib/acessos";
import { tituloAula } from "@/lib/cursos";

const num = (n: number) => n.toLocaleString("pt-BR");
const pessoas = (n: number) => `${num(n)} ${n === 1 ? "pessoa" : "pessoas"}`;
const largura = (n: number, max: number) => ({ width: `${n ? Math.max(2, (n / Math.max(max, 1)) * 100) : 0}%` });

function Resumo({ itens }: { itens: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {itens.map(([r, v]) => (
        <div key={r} className="flex flex-col rounded-2xl border border-linha bg-fundo p-4">
          <dt className="text-sm text-apagado">{r}</dt>
          <dd className="mt-1 text-3xl font-semibold leading-none">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Lista de cursos: toque num deles para ver aula por aula. */
export function CursosAcessados({ cursos, href }: { cursos: AcessoCurso[]; href: (slug: string) => string }) {
  if (!cursos.length) return <p className="rounded-2xl bg-suave p-5 text-apagado">Ninguém abriu um curso neste período.</p>;
  const max = Math.max(...cursos.map((c) => c.pessoas));
  return (
    <Bloco titulo="Cursos das Trilhas" texto="Toque num curso para ver até qual aula as pessoas foram.">
      <ul className="divide-y divide-linha">
        {cursos.map((c) => {
          const foi = Math.max(0, ...c.aulas.filter((a) => a.pessoas > 0).map((a) => a.pos));
          return (
            <li key={c.slug}>
              <Link href={href(c.slug)} scroll={false} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-suave">
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 break-words font-semibold">{c.titulo}</span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">{pessoas(c.pessoas)}</span>
                  </span>
                  <span className="mt-1 block h-2.5 rounded-r bg-azul" style={largura(c.pessoas, max)} />
                  <span className="mt-1 block text-xs text-apagado">
                    {[areaDoCursoNoPainel(c)?.nome, foi ? `foram até a aula ${foi} de ${c.aulas.length}` : c.pessoas ? "só viram a página do curso" : "sem visitas no período", c.inscritos ? `${num(c.inscritos)} ${c.inscritos === 1 ? "inscrito" : "inscritos"}` : null].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <Icone nome="seta" className="h-5 w-5 shrink-0 opacity-50" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Bloco>
  );
}

/** Um curso, aula por aula: quantos abriram cada uma e onde pararam. */
export function CursoDetalhado({ c, voltar }: { c: AcessoCurso; voltar: string }) {
  const max = Math.max(c.pessoas, 1);
  const area = areaDoCursoNoPainel(c);
  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <Link href={voltar} scroll={false} className="text-sm font-semibold underline underline-offset-4">← Todos os cursos</Link>
        <h2 className="mt-2 font-titulo text-3xl leading-none tracking-wide sm:text-4xl">{c.titulo}</h2>
        <p className="mt-1 text-sm text-apagado">
          {[area && `Trilha ${area.passo}: ${area.nome}`, c.trilha_titulo].filter(Boolean).join(" · ")}{" "}
          <a href={`/estudar/trilhas/curso/${c.slug}`} target="_blank" rel="noopener" className="font-semibold text-texto underline underline-offset-4">Ver no site</a>
        </p>
      </div>
      <Resumo itens={[["Pessoas que abriram", num(c.pessoas)], ["Só viram a página", num(c.so_pagina)], ["Entraram na prova", num(c.prova)], ["Páginas abertas", num(c.acessos)]]} />
      <Bloco titulo="Até onde foram, aula por aula" texto="A barra mostra quantas pessoas abriram a aula. “Pararam aqui” é quem não abriu nenhuma aula depois dela.">
        <ol className="space-y-4">
          {c.aulas.map((a) => (
            <li key={a.slug} className="flex gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-suave text-sm font-bold tabular-nums">{a.pos}</span>
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 break-words font-semibold">{tituloAula(a.titulo)}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{pessoas(a.pessoas)}</span>
                </p>
                <span className="mt-1 block h-2.5 rounded-r bg-suave"><span className="block h-full rounded-r bg-azul" style={largura(a.pessoas, max)} /></span>
                <p className="mt-1 text-xs text-apagado">
                  {[a.ate_aqui ? `${num(a.ate_aqui)} ${a.ate_aqui === 1 ? "parou" : "pararam"} aqui` : null, a.seg ? `ficam ${tempoCurto(a.seg)} em média` : null, a.concluiram ? `${num(a.concluiram)} ${a.concluiram === 1 ? "marcou" : "marcaram"} como concluída` : null].filter(Boolean).join(" · ") || (a.pessoas ? "seguiram para outra aula" : "ninguém abriu no período")}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Bloco>
      <Bloco titulo="Quem se inscreveu com a conta" texto="Desde o começo do site, só em números.">
        {c.inscritos ? (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            {(
              [
                ["Inscritos", num(c.inscritos)],
                ["Ainda sem aula concluída", num(c.inscritos_sem_aula)],
                ["Terminaram as aulas", num(c.terminaram)],
                ["Provas feitas", num(c.provas_feitas)],
                ["Nota média", c.nota_media === null ? "—" : `${c.nota_media}%`],
                ["Certificados", num(c.certificados)],
              ] as const
            ).map(([r, v]) => (
              <div key={r} className="flex items-baseline justify-between gap-2 border-b border-linha py-1.5">
                <dt className="text-apagado">{r}</dt>
                <dd className="font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-apagado">Ninguém se inscreveu neste curso ainda.</p>
        )}
      </Bloco>
    </div>
  );
}

/** Todas as páginas de uma parte do site, com o tempo e quantos saíram ali. */
export function PaginasDetalhadas({ paginas, secao, filtros }: { paginas: AcessoPagina[]; secao: string | null; filtros: { id: string; nome: string; href: string }[] }) {
  return (
    <div className="space-y-4">
      <nav aria-label="Parte do site" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {filtros.map((f) => {
          const ativo = (secao ?? "") === f.id;
          return (
            <Link key={f.id} href={f.href} scroll={false} aria-current={ativo ? "true" : undefined} className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold ${ativo ? "border-texto bg-texto text-fundo" : "border-linha hover:border-texto"}`}>
              {f.nome}
            </Link>
          );
        })}
      </nav>
      <Bloco titulo={secao ? `Páginas de ${nomeSecao(secao)}` : "Todas as páginas"} texto="Tempo é quanto ficam, em média, antes de abrir outra página. Saíram é quantas visitas terminaram ali.">
        {paginas.length ? (
          <ul className="divide-y divide-linha">
            {paginas.map((p) => (
              <li key={p.caminho} className="py-3">
                <p className="flex items-baseline justify-between gap-3">
                  <a href={p.caminho} target="_blank" rel="noopener" className="min-w-0 break-words font-semibold hover:underline">{p.titulo ?? (p.caminho === "/" ? "Página inicial" : p.caminho)}</a>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">{num(p.n)} {p.n === 1 ? "acesso" : "acessos"}</span>
                </p>
                <p className="mt-0.5 text-xs text-apagado">
                  {[secao ? null : nomeSecao(p.secao), p.v ? pessoas(p.v) : null, p.seg ? `ficam ${tempoCurto(p.seg)}` : null, p.saidas ? `${num(p.saidas)} ${p.saidas === 1 ? "saiu" : "saíram"} daqui` : null].filter(Boolean).join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-apagado">Nada neste período.</p>
        )}
      </Bloco>
    </div>
  );
}

const quando = (iso: string) => new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit" }).replace(/,? (\d\d)( h)?$/, ", por volta das $1h");

/** O caminho de cada visita, página por página. Sem nome e só com a hora cheia. */
export function VisitasDetalhadas({ visitas }: { visitas: AcessoVisita[] }) {
  if (!visitas.length) return <p className="rounded-2xl bg-suave p-5 text-apagado">Nenhuma visita neste período.</p>;
  return (
    <div>
      <p className="mb-3 text-sm text-apagado">{visitas.length === 1 ? "Só uma visita no período." : `As últimas ${visitas.length} visitas.`} Toque para ver o caminho que a pessoa fez. Sem nome: cada linha é um aparelho.</p>
      <ul className="space-y-2">
        {visitas.map((v, i) => {
          const partes = [...new Set(v.passos.map((p) => nomeSecao(p.secao)))];
          return (
            <li key={i}>
              <details className="group rounded-2xl border border-linha bg-fundo">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <Icone nome={APARELHOS[v.aparelho]?.icone ?? "lista"} className="h-6 w-6 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{partes.slice(0, 3).join(", ")}{partes.length > 3 && ` e mais ${partes.length - 3}`}</span>
                    <span className="block text-xs text-apagado">
                      {[quando(v.hora), `${v.n} ${v.n === 1 ? "página" : "páginas"}`, v.seg ? tempoCurto(v.seg) : null, v.origem && v.origem !== "direto" ? `veio de ${juntarOrigens([{ id: v.origem, n: 1 }])[0].nome}` : null].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span aria-hidden className="text-xl text-apagado transition group-open:rotate-90">›</span>
                </summary>
                <ol className="mx-4 mb-4 space-y-3 border-l-2 border-linha pl-4 text-sm">
                  {v.passos.map((p, j) => (
                    <li key={j} className="flex items-start gap-2">
                      <Icone nome={SECOES[p.secao]?.icone ?? "lista"} className="mt-0.5 h-4 w-4 shrink-0" />
                      <span className="min-w-0 flex-1 break-words">
                        <strong>{p.titulo ?? (p.caminho === "/" || !p.caminho ? nomeSecao(p.secao) : p.caminho)}</strong>
                        <span className="block text-xs text-apagado">{p.seg !== null ? `ficou ${tempoCurto(p.seg)}` : j === v.passos.length - 1 && v.n <= 40 ? "última página" : "voltou depois"}</span>
                      </span>
                    </li>
                  ))}
                  {v.n > v.passos.length && <li className="text-apagado">e mais {v.n - v.passos.length} páginas</li>}
                </ol>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
