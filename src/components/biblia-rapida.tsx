"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icone } from "@/components/icone";
import { LeitorBiblia } from "@/components/leitor-biblia";
import { lerMarcados } from "@/lib/acoes/biblia";
import type { Marcados } from "@/lib/biblia-marcados";
import type { Trecho } from "@/lib/devocional";

type Ref = { id: string; referencia: string; frase: string | null; minuto: string | null };

/**
 * Bíblia rápida da mensagem: os versículos citados viram botões e abrem uma gaveta com o texto,
 * sem sair da página (o áudio no mini player continua tocando).
 */
export function BibliaRapida({ principal, refs }: { principal: string | null; refs: Ref[] }) {
  const atalhos = [...new Set([principal, ...refs.map((r) => r.referencia)].filter(Boolean) as string[])];
  const [aberta, setAberta] = useState(false);
  const [ref, setRef] = useState(atalhos[0] ?? "João 1");
  const [trecho, setTrecho] = useState<(Trecho & { logado: boolean; marcados: Marcados }) | null>(null);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const lista = useRef<HTMLDivElement>(null);
  const pedido = useRef(0);

  const carregar = useCallback(async (r: string) => {
    const n = ++pedido.current; // se a pessoa tocar em outra passagem antes de carregar, vale a última
    setRef(r);
    setErro("");
    const resp = await fetch(`/api/biblia?v=2&ref=${encodeURIComponent(r)}`).catch(() => null);
    if (n !== pedido.current) return;
    if (!resp?.ok) {
      setErro("Não achei essa passagem. Tente algo como “João 3:16”.");
      return;
    }
    const novo: Trecho = await resp.json();
    const meus = await lerMarcados(novo.usfm, novo.capitulo).catch(() => ({ logado: false, marcados: {} }));
    if (n === pedido.current) setTrecho({ ...novo, ...meus });
  }, []);

  const abrir = (r: string) => {
    window.dispatchEvent(new Event("player:minimizar"));
    setAberta(true);
    void carregar(r);
  };

  // Ao trocar de passagem, rola até o primeiro versículo marcado
  useEffect(() => {
    if (!trecho || !aberta) return;
    const alvo = lista.current?.querySelector<HTMLElement>("[data-marcado='1']");
    lista.current?.scrollTo({ top: alvo ? alvo.offsetTop - 12 : 0 });
  }, [trecho, aberta]);

  useEffect(() => {
    if (!aberta) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setAberta(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberta]);

  const capitulo = (n: number) => trecho && void carregar(`${trecho.livroSlug} ${n}`);

  return (
    <>
      <button
        type="button"
        onClick={() => abrir(ref)}
        className="mt-6 flex w-full items-center gap-4 rounded-3xl bg-azul p-4 text-left text-white transition hover:-translate-y-0.5 sm:p-5"
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/15">
          <Icone nome="biblia" className="h-7 w-7" />
        </span>
        <span className="flex-1">
          <span className="block font-titulo text-3xl leading-none tracking-wide">Abrir Bíblia</span>
          <span className="block text-sm text-white/80">{atalhos.length ? `Leia ${atalhos.slice(0, 3).join(", ")}${atalhos.length > 3 ? "…" : ""} sem sair da mensagem` : "Leia sem sair da mensagem"}</span>
        </span>
        <span className="text-2xl" aria-hidden>
          ↑
        </span>
      </button>

      {!!refs.length && (
        <section className="mt-8">
          <h2 className="font-titulo text-3xl tracking-wide">Referências bíblicas</h2>
          <p className="text-sm text-apagado">Toque para ler o versículo.</p>
          <ul className="mt-3 divide-y divide-linha rounded-2xl border border-linha">
            {refs.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => abrir(r.referencia)} className="flex w-full gap-4 p-4 text-left hover:bg-suave">
                  {r.minuto && <span className="w-12 shrink-0 font-mono text-sm text-apagado">{r.minuto}</span>}
                  <span className="flex-1">
                    <strong className="underline decoration-azul decoration-2 underline-offset-4">{r.referencia}</strong>
                    {r.frase && <span className="block text-apagado">{r.frase}</span>}
                  </span>
                  <Icone nome="biblia" className="h-5 w-5 shrink-0 text-azul" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {aberta && (
        <div className="fixed inset-0 z-[45]" role="dialog" aria-modal="true" aria-label="Bíblia">
          <button type="button" aria-label="Fechar Bíblia" onClick={() => setAberta(false)} className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-x-0 bottom-0 flex h-[85dvh] flex-col rounded-t-3xl bg-fundo text-texto shadow-2xl md:inset-x-auto md:right-4 md:top-4 md:h-auto md:w-[28rem] md:rounded-3xl md:bottom-24">
            <div className="flex items-center gap-2 border-b border-linha p-4">
              <Icone nome="biblia" className="h-6 w-6 text-azul" />
              <p className="flex-1 truncate font-titulo text-2xl tracking-wide">{trecho?.titulo.replace(/:.*/, "") ?? ref}</p>
              <button type="button" onClick={() => setAberta(false)} className="grid h-11 w-11 place-items-center rounded-full bg-suave" aria-label="Fechar">
                <Icone nome="fechar" className="h-5 w-5" />
              </button>
            </div>

            {atalhos.length > 0 && (
              <div className="flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
                {atalhos.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => void carregar(a)}
                    className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold ${a === ref ? "bg-azul text-white" : "bg-suave"}`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            )}

            <form
              className="flex gap-2 px-4 pb-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (busca.trim()) void carregar(busca.trim());
              }}
            >
              <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: Salmos 23, Jo 3:16…" className="min-h-11 flex-1 rounded-full border border-linha bg-fundo px-4 text-base" />
              <button type="submit" className="grid h-11 w-11 place-items-center rounded-full bg-texto text-fundo" aria-label="Buscar passagem">
                <Icone nome="lupa" className="h-5 w-5" />
              </button>
            </form>

            <div ref={lista} className="relative flex-1 overflow-y-auto px-5 pb-[24rem]">
              {erro && <p className="rounded-2xl bg-vermelho-claro p-4 text-sm">{erro}</p>}
              {!trecho && !erro && <p className="py-10 text-center text-apagado">Carregando…</p>}
              {trecho && (
                <>
                  <LeitorBiblia
                    key={`${trecho.usfm}-${trecho.capitulo}-${ref}`}
                    usfm={trecho.usfm}
                    livroNome={trecho.titulo.replace(/\s+\d+(:.*)?$/, "")}
                    capitulo={trecho.capitulo}
                    versao="BLIVRE"
                    logado={trecho.logado}
                    iniciais={trecho.marcados}
                    caminho={`/estudar/biblia/${trecho.livroSlug}/${trecho.capitulo}`}
                  >
                  <div className="space-y-2 text-lg leading-relaxed">
                    {trecho.versiculos.map(([n, t]) => {
                      const marcado = trecho.inicio != null && n >= trecho.inicio && n <= (trecho.fim ?? trecho.inicio);
                      // Ao tocar, o versículo sobe para o topo e não fica atrás das opções
                      return (
                        <p key={n} data-v={n} onClick={(e) => e.currentTarget.scrollIntoView({ block: "start" })} data-marcado={marcado ? "1" : undefined} className={`scroll-mt-3 border-l-4 pl-2 ${marcado ? "border-azul" : "border-transparent"}`}>
                          <sup className="mr-1 font-bold text-apagado">{n}</sup>
                          {t}
                        </p>
                      );
                    })}
                  </div>
                  </LeitorBiblia>
                  <div className="mt-6 flex items-center justify-between gap-2">
                    <button type="button" disabled={trecho.capitulo <= 1} onClick={() => capitulo(trecho.capitulo - 1)} className="min-h-11 rounded-full bg-suave px-4 text-sm font-semibold disabled:opacity-40">
                      ← Cap. {trecho.capitulo - 1}
                    </button>
                    <Link href={`/estudar/biblia/${trecho.livroSlug}/${trecho.capitulo}`} className="text-sm font-semibold underline underline-offset-4">
                      Bíblia completa
                    </Link>
                    <button
                      type="button"
                      disabled={trecho.capitulo >= trecho.total}
                      onClick={() => capitulo(trecho.capitulo + 1)}
                      className="min-h-11 rounded-full bg-suave px-4 text-sm font-semibold disabled:opacity-40"
                    >
                      Cap. {trecho.capitulo + 1} →
                    </button>
                  </div>
                  <p className="mt-4 text-xs text-apagado">Texto: Bíblia Livre (CC BY 3.0 BR).</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
