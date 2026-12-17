"use client";

import { useState } from "react";
import Link from "next/link";
import { Icone, Selo, type Tom } from "@/components/icone";
import { SITUACOES_ESBOCO, type TemaEsboco } from "@/conteudo/temas-esboco";

const TONS: Tom[] = ["vermelho", "amarelo", "azul", "roxo"];

type Trecho = { titulo: string; versiculos: [number, string][]; inicio: number | null; fim: number | null };

/** Mostra o texto de um versículo ao tocar (busca na Bíblia do site). */
function VersiculoAbrir({ referencia }: { referencia: string }) {
  const [texto, setTexto] = useState<string | null>(null);
  const [aberto, setAberto] = useState(false);

  async function alternar() {
    setAberto((a) => !a);
    if (texto != null) return;
    try {
      const r = await fetch(`/api/biblia?ref=${encodeURIComponent(referencia)}`);
      const t: Trecho = await r.json();
      const vs = t.inicio == null ? t.versiculos : t.versiculos.filter(([n]) => n >= t.inicio! && n <= (t.fim ?? t.inicio!));
      setTexto(vs.map(([, v]) => v).join(" "));
    } catch {
      setTexto("Não consegui abrir agora.");
    }
  }

  return (
    <li>
      <button type="button" onClick={alternar} aria-expanded={aberto} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${aberto ? "border-texto bg-texto text-fundo" : "border-linha"}`}>
        {referencia}
      </button>
      {aberto && <p className="mt-2 rounded-xl bg-suave p-3 text-sm leading-relaxed">{texto ?? "Abrindo..."}</p>}
    </li>
  );
}

function CartaoTema({ t, tipo, tom }: { t: TemaEsboco; tipo: string; tom: Tom }) {
  const [aberto, setAberto] = useState(false);
  return (
    <li className="rounded-2xl border border-linha">
      <button type="button" onClick={() => setAberto((a) => !a)} aria-expanded={aberto} className="flex w-full items-start gap-3 p-4 text-left">
        <Selo nome="biblia" tom={tom} tamanho="sm" />
        <span className="min-w-0 flex-1">
          <strong className="block leading-snug">{t.titulo}</strong>
          <span className="mt-0.5 block text-sm text-apagado">{t.ideia}</span>
          <span className="mt-1 block text-xs font-bold uppercase tracking-widest text-apagado">Base: {t.base}</span>
        </span>
        <span className="mt-1 text-xl text-apagado" aria-hidden>
          {aberto ? "−" : "+"}
        </span>
      </button>
      {aberto && (
        <div className="space-y-4 border-t border-linha p-4">
          <div>
            <p className="text-sm font-bold">Pontos da pregação</p>
            <ol className="mt-2 space-y-2">
              {t.pontos.map((p, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-texto text-sm font-bold text-fundo">{i + 1}</span>
                  <span>
                    <span className="font-semibold">{p.titulo}</span>
                    <span className="block text-sm text-apagado">{p.ref}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="text-sm font-bold">Versículos recomendados</p>
            <p className="text-xs text-apagado">Toque para ler.</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {t.recomendados.map((r) => (
                <VersiculoAbrir key={r} referencia={r} />
              ))}
            </ul>
          </div>
          <p className="rounded-xl bg-amarelo-claro p-3 text-sm">
            <strong>Para aplicar:</strong> {t.aplicacao}
          </p>
          <Link
            href={`/estudar/meus-documentos/novo?tipo=${tipo}&modo=tema&tema=${t.slug}`}
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-texto font-semibold text-fundo"
          >
            <Icone nome="editar" className="h-5 w-5" /> Usar este tema e continuar
          </Link>
        </div>
      )}
    </li>
  );
}

/** Montar por tema: escolha o que está vivendo, veja temas com pontos e versículos, e comece com uma base pronta. */
export function MontarPorTema({ tipo }: { tipo: "devocional" | "esboco" }) {
  const [escolhidas, setEscolhidas] = useState<string[]>([]);
  const [verTemas, setVerTemas] = useState(false);
  const situacoes = SITUACOES_ESBOCO.filter((s) => escolhidas.includes(s.slug));

  if (verTemas && situacoes.length)
    return (
      <div className="space-y-8">
        <button type="button" onClick={() => setVerTemas(false)} className="text-sm font-semibold text-apagado underline underline-offset-4">
          ← Mudar o que estou vivendo
        </button>
        {situacoes.map((s) => {
          const tom = TONS[SITUACOES_ESBOCO.indexOf(s) % TONS.length];
          return (
            <section key={s.slug}>
              <h2 className="flex items-center gap-3 font-titulo text-3xl tracking-wide">
                <Selo nome={s.icone} tom={tom} tamanho="sm" /> {s.nome}
              </h2>
              <p className="mb-3 mt-1 text-sm text-apagado">Toque num tema para ver os pontos e os versículos.</p>
              <ul className="space-y-3">
                {s.temas.map((t) => (
                  <CartaoTema key={t.slug} t={t} tipo={tipo} tom={tom} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    );

  return (
    <div>
      <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">O que você está vivendo?</h2>
      <p className="mt-1 text-apagado">Pode escolher mais de um.</p>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SITUACOES_ESBOCO.map((s, i) => {
          const on = escolhidas.includes(s.slug);
          return (
            <li key={s.slug}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setEscolhidas((e) => (on ? e.filter((x) => x !== s.slug) : [...e, s.slug]))}
                className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 p-2.5 text-left text-sm font-semibold transition ${on ? "border-texto bg-amarelo-claro" : "border-linha hover:border-texto"}`}
              >
                <Selo nome={s.icone} tom={TONS[i % TONS.length]} tamanho="sm" />
                <span className="leading-tight">{s.nome}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!!escolhidas.length && (
      <div className="sticky bottom-20 z-10 mt-6 md:bottom-4">
        <button
          type="button"
          onClick={() => {
            setVerTemas(true);
            window.scrollTo({ top: 0 });
          }}
          className="flex min-h-14 w-full items-center justify-center rounded-full bg-texto text-lg font-semibold text-fundo shadow-xl disabled:opacity-40"
        >
          Ver temas ({situacoes.reduce((n, s) => n + s.temas.length, 0)})
        </button>
      </div>
      )}
    </div>
  );
}
