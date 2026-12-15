"use client";

import { useEffect, useMemo, useState } from "react";
import { embaralhar, recorde } from "./catalogo";

const SIMBOLOS = ["🕊️", "🐑", "🍞", "🐟", "⛵", "🌈", "🦁", "🍇", "🏺", "📜", "🔥", "⭐", "👑", "🪔", "🌿", "🐫", "⚓"];

type Peca = { id: number; c: number; r: number; l: number; s: string };

/** Tabuleiro em pirâmide: 48 + 16 + 4 = 68 peças (34 pares). */
function posicoes() {
  const p: Omit<Peca, "s">[] = [];
  let id = 0;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) p.push({ id: id++, c, r, l: 0 });
  for (let r = 1; r < 5; r++) for (let c = 2; c < 6; c++) p.push({ id: id++, c, r, l: 1 });
  for (let r = 2; r < 4; r++) for (let c = 3; c < 5; c++) p.push({ id: id++, c, r, l: 2 });
  return p;
}

const chave = (c: number, r: number, l: number) => `${c},${r},${l}`;
function livres<T extends { c: number; r: number; l: number }>(lista: T[]) {
  const ocupado = new Set(lista.map((p) => chave(p.c, p.r, p.l)));
  return lista.filter((p) => !ocupado.has(chave(p.c, p.r, p.l + 1)) && (!ocupado.has(chave(p.c - 1, p.r, p.l)) || !ocupado.has(chave(p.c + 1, p.r, p.l))));
}

/** Distribui os símbolos tirando pares livres de trás para frente: sempre tem solução. */
function distribuir(base: Omit<Peca, "s">[]): Peca[] {
  for (let tentativa = 0; tentativa < 200; tentativa++) {
    const restantes = [...base];
    const simbolos = embaralhar(Array.from({ length: base.length / 2 }, (_, i) => SIMBOLOS[i % SIMBOLOS.length]));
    const saida: Peca[] = [];
    let ok = true;
    while (restantes.length) {
      const f = embaralhar(livres(restantes));
      if (f.length < 2) {
        ok = false;
        break;
      }
      const s = simbolos.pop()!;
      for (const p of f.slice(0, 2)) {
        saida.push({ ...p, s });
        restantes.splice(restantes.indexOf(p), 1);
      }
    }
    if (ok) return saida;
  }
  return base.map((p, i) => ({ ...p, s: SIMBOLOS[Math.floor(i / 2) % SIMBOLOS.length] }));
}

export default function Mahjong() {
  const [pecas, setPecas] = useState<Peca[]>(() => distribuir(posicoes()));
  const [sel, setSel] = useState<number | null>(null);
  const [dica, setDica] = useState<number[]>([]);
  const [inicio] = useState(() => Date.now());
  const [agora, setAgora] = useState(() => Date.now());
  const [fim, setFim] = useState<{ seg: number; novo: boolean } | null>(null);

  const disponiveis = useMemo(() => new Set(livres(pecas).map((p) => p.id)), [pecas]);
  const jogadas = useMemo(() => {
    const porSimbolo = new Map<string, number[]>();
    for (const p of pecas) if (disponiveis.has(p.id)) porSimbolo.set(p.s, [...(porSimbolo.get(p.s) ?? []), p.id]);
    return [...porSimbolo.values()].filter((ids) => ids.length >= 2);
  }, [pecas, disponiveis]);

  useEffect(() => {
    if (fim) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [fim]);

  const tocar = (p: Peca) => {
    if (!disponiveis.has(p.id) || fim) return;
    setDica([]);
    if (sel === null) return setSel(p.id);
    if (sel === p.id) return setSel(null);
    const outra = pecas.find((x) => x.id === sel)!;
    if (outra.s !== p.s) return setSel(p.id);
    const resto = pecas.filter((x) => x.id !== p.id && x.id !== sel);
    setPecas(resto);
    setSel(null);
    if (!resto.length) {
      const seg = Math.max(1, Math.round((agora - inicio) / 1000));
      setFim({ seg, novo: recorde.salvar("mahjong", seg, true) });
    }
  };

  const misturar = () => {
    const nova = distribuir(pecas.map(({ id, c, r, l }) => ({ id, c, r, l })));
    setPecas(nova);
    setSel(null);
  };

  const seg = Math.round((agora - inicio) / 1000);
  const tam = "var(--t)";

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">
          ⏱ {Math.floor(seg / 60)}:{String(seg % 60).padStart(2, "0")} · {pecas.length} peças · {jogadas.length} {jogadas.length === 1 ? "jogada" : "jogadas"} possíveis
        </p>
        <div className="flex gap-2">
          <button onClick={() => setDica(jogadas[0]?.slice(0, 2) ?? [])} className="min-h-11 rounded-full bg-white/15 px-4 font-semibold">💡 Dica</button>
          <button onClick={misturar} className="min-h-11 rounded-full bg-white/15 px-4 font-semibold">🔀 Misturar</button>
        </div>
      </div>
      {!jogadas.length && !fim && <p className="mb-3 rounded-2xl bg-amber-400 p-3 text-center font-semibold text-zinc-900">Sem pares livres. Toque em Misturar para continuar.</p>}

      <div className="mx-auto overflow-x-auto pb-4 [--t:clamp(34px,10.5vw,64px)]">
        <div className="relative mx-auto" style={{ width: `calc(${tam} * 8 + 16px)`, height: `calc(${tam} * 1.3 * 6 + 16px)` }}>
          {[...pecas]
            .sort((a, b) => a.l - b.l || a.r - b.r || a.c - b.c)
            .map((p) => {
              const livre = disponiveis.has(p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => tocar(p)}
                  aria-label={`${p.s}${livre ? "" : " (presa)"}`}
                  className={`absolute grid place-items-center rounded-lg border-2 text-[calc(var(--t)*0.55)] shadow-[3px_4px_0_#78716c] transition ${
                    sel === p.id ? "border-amber-400 bg-amber-100 -translate-y-1" : dica.includes(p.id) ? "animate-pulse border-sky-400 bg-sky-100" : "border-stone-300 bg-stone-50"
                  } ${livre ? "cursor-pointer" : "brightness-75"}`}
                  style={{ width: tam, height: `calc(${tam} * 1.3)`, left: `calc(${tam} * ${p.c} + ${8 - p.l * 5}px)`, top: `calc(${tam} * 1.3 * ${p.r} + ${8 - p.l * 5}px)`, zIndex: p.l * 100 + p.r }}
                >
                  {p.s}
                </button>
              );
            })}
        </div>
      </div>

      {fim && (
        <div className="mt-4 rounded-3xl bg-white p-6 text-center text-zinc-900">
          <p className="font-titulo text-4xl tracking-wide">Tabuleiro limpo! 🎉</p>
          <p className="mt-1">Tempo: {Math.floor(fim.seg / 60)}min {fim.seg % 60}s {fim.novo && "· novo recorde!"}</p>
          <button onClick={() => location.reload()} className="mt-4 min-h-12 rounded-full bg-zinc-900 px-6 font-semibold text-white">Jogar de novo</button>
        </div>
      )}
      <p className="mt-4 text-sm text-white/70">Toque em duas peças iguais que estejam livres: sem peça por cima e com o lado esquerdo ou direito aberto.</p>
    </div>
  );
}
