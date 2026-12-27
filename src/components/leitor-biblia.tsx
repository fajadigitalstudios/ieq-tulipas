"use client";

import Link from "@/components/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { alternarFavorito, desmarcarCapitulo, desmarcarVersiculo, marcarCor, salvarNota } from "@/lib/acoes/biblia";
import { CORES_BIBLIA } from "@/lib/biblia-cores";

type Marcado = Record<number, { nota: string | null; cor?: string | null }>;

type Props = {
  children: ReactNode;
  usfm: string;
  livroNome: string;
  capitulo: number;
  versao: string;
  logado: boolean;
  iniciais: Marcado;
  caminho: string;
};

/** Faixa de texto de um versículo: Bíblia Livre usa <p data-v>, a NVI usa marcadores <span class="yv-v" v="N">. */
function faixaDoVersiculo(raiz: HTMLElement, n: number): Range | null {
  const range = document.createRange();
  const p = raiz.querySelector(`[data-v="${n}"]`);
  if (p) {
    range.selectNodeContents(p);
    return range;
  }
  const marcadores = [...raiz.querySelectorAll<HTMLElement>(".yv-v[v]")];
  const i = marcadores.findIndex((m) => Number(m.getAttribute("v")) === n);
  if (i < 0) return null;
  range.setStartAfter(marcadores[i]);
  const prox = marcadores.slice(i + 1).find((m) => Number(m.getAttribute("v")) > n);
  if (prox) range.setEndBefore(prox);
  else range.setEnd(raiz, raiz.childNodes.length);
  return range;
}

function versiculoNoClique(raiz: HTMLElement, alvo: Node): number | null {
  const el = alvo instanceof Element ? alvo : alvo.parentElement;
  const p = el?.closest<HTMLElement>("[data-v]");
  if (p && raiz.contains(p)) return Number(p.dataset.v);
  let achado: number | null = null;
  for (const m of raiz.querySelectorAll<HTMLElement>(".yv-v[v]")) {
    if (m === alvo || m.compareDocumentPosition(alvo) & Node.DOCUMENT_POSITION_FOLLOWING) achado = Number(m.getAttribute("v"));
    else break;
  }
  return achado;
}

/** O nó de texto exatamente sob o dedo/mouse (o alvo do clique é o parágrafo inteiro). */
function noNoPonto(x: number, y: number): Node | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  if (doc.caretPositionFromPoint) return doc.caretPositionFromPoint(x, y)?.offsetNode ?? null;
  return doc.caretRangeFromPoint?.(x, y)?.startContainer ?? null;
}

// Cada leitor da página guarda as suas faixas; o realce junta todas (um dia de plano pode ter vários capítulos)
const FAIXAS = new Map<string, Map<object, Range[]>>();

function pintar(nome: string, faixas: (Range | null)[], dono: object) {
  if (typeof CSS === "undefined" || !("highlights" in CSS)) return;
  const porDono = FAIXAS.get(nome) ?? new Map<object, Range[]>();
  FAIXAS.set(nome, porDono);
  porDono.set(dono, faixas.filter((f): f is Range => Boolean(f)));
  const todas = [...porDono.values()].flat();
  if (todas.length) CSS.highlights.set(nome, new Highlight(...todas));
  else CSS.highlights.delete(nome);
}

export function LeitorBiblia({ children, usfm, livroNome, capitulo, versao, logado, iniciais, caminho }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const [dono] = useState(() => ({}));
  const [marcados, setMarcados] = useState<Marcado>(iniciais);
  const [sel, setSel] = useState<number | null>(null);
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();
  const router = useRouter();

  // Destaques: favoritos em amarelo, selecionado em azul.
  useEffect(() => {
    const r = raiz.current;
    if (!r) return;
    // salvos sem cor ficam com o amarelinho claro; cada cor tem seu marca-texto
    pintar("versiculo-favorito", Object.entries(marcados).filter(([, m]) => !m.cor).map(([n]) => faixaDoVersiculo(r, Number(n))), dono);
    for (const c of CORES_BIBLIA) pintar(`versiculo-cor-${c.id}`, Object.entries(marcados).filter(([, m]) => m.cor === c.id).map(([n]) => faixaDoVersiculo(r, Number(n))), dono);
    pintar("versiculo-selecionado", sel ? [faixaDoVersiculo(r, sel)] : [], dono);
  }, [marcados, sel, dono]);

  useEffect(
    () => () => {
      pintar("versiculo-favorito", [], dono);
      for (const c of CORES_BIBLIA) pintar(`versiculo-cor-${c.id}`, [], dono);
    },
    [dono],
  );

  // Link com #v16 abre o versículo já selecionado.
  useEffect(() => {
    const m = location.hash.match(/^#v(\d+)$/);
    const r = raiz.current;
    if (!m || !r) return;
    const n = Number(m[1]);
    const faixa = faixaDoVersiculo(r, n);
    if (!faixa) return;
    setSel(n);
    const alvo = r.querySelector(`[data-v="${n}"]`) ?? r.querySelector(`.yv-v[v="${n}"]`)?.parentElement;
    alvo?.scrollIntoView({ block: "center" });
  }, []);

  const aoClicar = useCallback((e: React.MouseEvent) => {
    const r = raiz.current;
    if (!r) return;
    // Só ignora o toque quando a pessoa está selecionando texto dentro da leitura
    const s = window.getSelection();
    if (s && !s.isCollapsed && s.toString().trim() && s.anchorNode && r.contains(s.anchorNode)) return;
    const no = noNoPonto(e.clientX, e.clientY);
    const n = versiculoNoClique(r, no && r.contains(no) ? no : (e.target as Node));
    if (!n) return;
    e.preventDefault();
    setAviso(null);
    setEditando(false);
    setSel((atual) => (atual === n ? null : n));
  }, []);

  const ref = sel ? `${usfm}.${capitulo}.${sel}` : "";
  const marcado = sel ? marcados[sel] : undefined;

  function favoritar() {
    if (!sel) return;
    const n = sel;
    iniciar(async () => {
      const r = await alternarFavorito(`${usfm}.${capitulo}.${n}`, versao);
      if (!r.ok) return setAviso(r.erro);
      setMarcados((m) => {
        const novo = { ...m };
        if (r.favorito) novo[n] = { nota: r.nota, cor: null };
        else delete novo[n];
        return novo;
      });
      setAviso(r.favorito ? "Salvo nos seus favoritos." : "Removido dos favoritos.");
    });
  }

  function guardarNota() {
    if (!sel) return;
    const n = sel;
    iniciar(async () => {
      const r = await salvarNota(`${usfm}.${capitulo}.${n}`, versao, rascunho);
      if (!r.ok) return setAviso(r.erro);
      setMarcados((m) => ({ ...m, [n]: { ...m[n], nota: r.nota } }));
      setEditando(false);
      setAviso(r.nota ? "Anotação salva." : "Anotação apagada.");
    });
  }

  function pintarCor(cor: string | null) {
    if (!sel) return;
    const n = sel;
    const antes = marcados;
    // Muda na tela na hora; se o servidor recusar, volta como estava
    setMarcados((m) => {
      const novo = { ...m };
      if (cor) novo[n] = { nota: m[n]?.nota ?? null, cor };
      else if (m[n]?.nota) novo[n] = { ...m[n], cor: null };
      else delete novo[n];
      return novo;
    });
    setAviso(null);
    iniciar(async () => {
      const r = await marcarCor(`${usfm}.${capitulo}.${n}`, versao, cor);
      if (!r.ok) {
        setMarcados(antes);
        return setAviso(r.erro);
      }
      setMarcados((m) => {
        const novo = { ...m };
        if (r.favorito) novo[n] = { nota: r.nota, cor: r.cor ?? null };
        else delete novo[n];
        return novo;
      });
      setAviso(cor ? "Marcado e salvo nos seus versículos." : r.favorito ? "Cor removida. A anotação continua salva." : "Versículo desmarcado.");
    });
  }

  function desmarcar() {
    if (!sel) return;
    const n = sel;
    if (marcados[n]?.nota && !confirm("Este versículo tem uma anotação. Desmarcar apaga a anotação também. Continuar?")) return;
    const antes = marcados;
    setMarcados((m) => {
      const novo = { ...m };
      delete novo[n];
      return novo;
    });
    iniciar(async () => {
      const r = await desmarcarVersiculo(`${usfm}.${capitulo}.${n}`);
      if (!r.ok) {
        setMarcados(antes);
        return setAviso(r.erro ?? "Não foi possível desmarcar.");
      }
      setAviso("Versículo desmarcado.");
    });
  }

  const totalMarcados = Object.keys(marcados).length;
  function desmarcarTudo() {
    const comNota = Object.values(marcados).some((m) => m.nota);
    if (!confirm(`Desmarcar todos os ${totalMarcados} versículos marcados de ${livroNome} ${capitulo}?${comNota ? " As anotações deste capítulo também serão apagadas." : ""}`)) return;
    const antes = marcados;
    setMarcados({});
    iniciar(async () => {
      const r = await desmarcarCapitulo(usfm, capitulo);
      if (!r.ok) {
        setMarcados(antes);
        return setAviso(r.erro ?? "Não foi possível desmarcar.");
      }
      setAviso("Capítulo desmarcado.");
    });
  }

  /** Abre "Montar meu devocional" já com este versículo (texto da versão que está na tela). */
  function linkDevocional() {
    if (!sel) return "#";
    const r = raiz.current;
    const texto = (r && faixaDoVersiculo(r, sel)?.toString().replace(/^\s*\d+\s*/, "").replace(/\s+/g, " ").trim()) || "";
    const q = new URLSearchParams({ tipo: "devocional", ref: `${livroNome} ${capitulo}:${sel}`, texto: texto.slice(0, 1500) });
    return `/estudar/meus-documentos/novo?${q}`;
  }

  async function copiarLink() {
    if (!sel) return;
    const url = `${location.origin}${caminho}#v${sel}`;
    try {
      await navigator.clipboard.writeText(url);
      setAviso("Link copiado.");
    } catch {
      setAviso(url);
    }
  }

  const botao = "min-h-11 rounded-full border-2 border-texto px-4 text-sm font-semibold hover:bg-suave disabled:opacity-50";

  return (
    <>
      <div ref={raiz} onClick={aoClicar} className="cursor-pointer">
        {children}
      </div>
      <p className="mt-6 text-sm text-apagado">Toque num versículo para marcar com cor, salvar, anotar ou começar um devocional.</p>

      {sel && (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-50 max-h-[70vh] overflow-y-auto rounded-t-3xl border-t border-linha bg-fundo/95 shadow-2xl backdrop-blur md:bottom-0" role="dialog" aria-label={`${livroNome} ${capitulo}:${sel}`}>
          <div className="mx-auto max-w-3xl px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <strong>
                {livroNome} {capitulo}:{sel} <span className="text-sm font-normal text-apagado">({versao})</span>
              </strong>
              <button type="button" onClick={() => setSel(null)} className="h-10 w-10 rounded-full text-xl hover:bg-suave" aria-label="Fechar">×</button>
            </div>

            {marcado?.nota && !editando && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-suave p-3 text-sm">{marcado.nota}</p>}

            {editando ? (
              <div className="mt-2">
                <textarea
                  value={rascunho}
                  onChange={(e) => setRascunho(e.target.value)}
                  maxLength={2000}
                  rows={3}
                  autoFocus
                  placeholder="O que Deus falou com você neste versículo?"
                  className="w-full rounded-xl border-2 border-linha bg-fundo p-3 text-base focus:border-texto focus:outline-none"
                />
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={guardarNota} disabled={pendente} className="min-h-11 rounded-full bg-texto px-5 text-sm font-semibold text-fundo disabled:opacity-50">
                    {pendente ? "Salvando..." : "Salvar anotação"}
                  </button>
                  <button type="button" onClick={() => setEditando(false)} className={botao}>Cancelar</button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {logado ? (
                  <>
                    <div className="flex w-full flex-wrap items-center gap-2" role="group" aria-label="Marcar com uma cor">
                      <button
                        type="button"
                        onClick={() => pintarCor(null)}
                        disabled={!marcado?.cor}
                        title="Sem cor"
                        aria-label="Tirar a cor deste versículo"
                        className="relative size-10 overflow-hidden rounded-full border-2 border-linha bg-fundo disabled:opacity-40"
                      >
                        <span aria-hidden className="absolute left-1/2 top-1/2 h-0.5 w-12 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-vermelho" />
                      </button>
                      {CORES_BIBLIA.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => pintarCor(marcado?.cor === c.id ? null : c.id)}
                          title={c.nome}
                          aria-label={`Marcar de ${c.nome.toLowerCase()}`}
                          aria-pressed={marcado?.cor === c.id}
                          style={{ backgroundColor: c.fundo }}
                          className={`size-10 rounded-full border-2 transition disabled:opacity-50 ${marcado?.cor === c.id ? "scale-110 border-texto ring-2 ring-texto/20" : "border-black/10"}`}
                        >
                          {marcado?.cor === c.id && <span aria-hidden className="font-bold text-zinc-900">✓</span>}
                        </button>
                      ))}
                    </div>
                    {(marcado || totalMarcados > 0) && (
                      <div className="flex w-full flex-wrap gap-2">
                        {marcado && (
                          <button type="button" onClick={desmarcar} className={botao}>
                            Desmarcar este versículo
                          </button>
                        )}
                        {totalMarcados > 0 && (
                          <button type="button" onClick={desmarcarTudo} className={botao}>
                            Desmarcar tudo do capítulo ({totalMarcados})
                          </button>
                        )}
                      </div>
                    )}
                    <button type="button" onClick={favoritar} disabled={pendente} className={botao} aria-pressed={Boolean(marcado)}>
                      {marcado ? "★ Salvo" : "☆ Salvar"}
                    </button>
                    <button type="button" onClick={() => { setRascunho(marcado?.nota ?? ""); setEditando(true); setAviso(null); }} className={botao}>
                      ✎ {marcado?.nota ? "Editar anotação" : "Anotar"}
                    </button>
                    <button
                      type="button"
                      disabled={pendente}
                      onClick={() => {
                        const n = sel;
                        const destino = linkDevocional();
                        iniciar(async () => {
                          // deixa o versículo salvo antes de abrir o devocional
                          if (!marcados[n]) await alternarFavorito(`${usfm}.${capitulo}.${n}`, versao);
                          router.push(destino);
                        });
                      }}
                      className="inline-flex min-h-11 items-center rounded-full bg-amarelo px-4 text-sm font-semibold text-zinc-900 disabled:opacity-50"
                    >
                      ✚ Começar devocional
                    </button>
                    <Link href="/estudar/biblia/favoritos" className={`${botao} inline-flex items-center`}>Meus versículos</Link>
                  </>
                ) : (
                  <Link href={`/entrar?voltar=${encodeURIComponent(`${caminho}#v${sel}`)}`} className={`${botao} inline-flex items-center`}>
                    Entre para marcar, salvar e fazer devocional
                  </Link>
                )}
                <button type="button" onClick={copiarLink} className={botao}>Copiar link</button>
              </div>
            )}
            {aviso && <p className="mt-2 break-all text-sm text-apagado" role="status">{aviso}</p>}
            <span className="sr-only">{ref}</span>
          </div>
        </div>
      )}
    </>
  );
}
