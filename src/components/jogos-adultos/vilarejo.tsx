"use client";

import { useEffect, useState } from "react";

type Recurso = "trigo" | "agua" | "madeira" | "pedra" | "siclos" | "fe";
type Estoque = Record<Recurso, number>;

const RECURSOS: { id: Recurso; nome: string; emoji: string }[] = [
  { id: "trigo", nome: "Trigo", emoji: "🌾" },
  { id: "agua", nome: "Água", emoji: "💧" },
  { id: "madeira", nome: "Madeira", emoji: "🪵" },
  { id: "pedra", nome: "Pedra", emoji: "🪨" },
  { id: "siclos", nome: "Siclos", emoji: "🪙" },
  { id: "fe", nome: "Fé", emoji: "🙏" },
];

type Predio = {
  id: string;
  nome: string;
  emoji: string;
  texto: string;
  custo: Partial<Estoque>;
  produz?: Partial<Estoque>;
  gasta?: Partial<Estoque>;
  moradores?: number;
  precisa?: { predio: string; qtd: number };
};

/** Produção por segundo de cada construção. */
const PREDIOS: Predio[] = [
  { id: "casa", nome: "Casa de pedra", emoji: "🏠", texto: "Abriga 4 moradores.", custo: { madeira: 10, pedra: 8 }, moradores: 4 },
  { id: "campo", nome: "Campo de trigo", emoji: "🌾", texto: "Como na colheita de Rute e Boaz.", custo: { madeira: 6, agua: 4 }, produz: { trigo: 1 } },
  { id: "poco", nome: "Poço", emoji: "🪣", texto: "Como o poço de Jacó, em Sicar.", custo: { pedra: 10 }, produz: { agua: 1.2 } },
  { id: "carpintaria", nome: "Carpintaria", emoji: "🪚", texto: "O ofício de José, o carpinteiro de Nazaré.", custo: { trigo: 15, pedra: 5 }, produz: { madeira: 0.8 } },
  { id: "pedreira", nome: "Pedreira", emoji: "⛏️", texto: "Pedras para os muros e casas.", custo: { madeira: 12, trigo: 10 }, produz: { pedra: 0.6 } },
  { id: "aprisco", nome: "Aprisco de ovelhas", emoji: "🐑", texto: "Os pastores de Belém guardavam seus rebanhos.", custo: { madeira: 25, agua: 20 }, produz: { siclos: 0.3, trigo: 0.2 }, precisa: { predio: "campo", qtd: 2 } },
  { id: "mercado", nome: "Mercado", emoji: "🏺", texto: "Troca trigo por siclos de prata.", custo: { madeira: 40, pedra: 30, trigo: 30 }, produz: { siclos: 1 }, gasta: { trigo: 0.8 }, precisa: { predio: "casa", qtd: 3 } },
  { id: "sinagoga", nome: "Sinagoga", emoji: "🕍", texto: "Lugar de ler as Escrituras e orar.", custo: { pedra: 80, madeira: 60, siclos: 40 }, produz: { fe: 0.5 }, precisa: { predio: "casa", qtd: 5 } },
  { id: "muralha", nome: "Trecho de muralha", emoji: "🧱", texto: "Proteção para a cidade, como fez Neemias.", custo: { pedra: 150, siclos: 60 }, produz: { fe: 0.2 }, precisa: { predio: "sinagoga", qtd: 1 } },
];

const MISSOES: { texto: string; ok: (e: Estado) => boolean; premio: Partial<Estoque>; versiculo: string }[] = [
  { texto: "Construa o primeiro campo de trigo", ok: (e) => (e.predios.campo ?? 0) >= 1, premio: { madeira: 10 }, versiculo: "“Os que semeiam em lágrimas segarão com alegria.” (Salmos 126:5)" },
  { texto: "Cave um poço", ok: (e) => (e.predios.poco ?? 0) >= 1, premio: { trigo: 15 }, versiculo: "“Quem beber da água que eu lhe der nunca terá sede.” (João 4:14)" },
  { texto: "Tenha 3 casas", ok: (e) => (e.predios.casa ?? 0) >= 3, premio: { pedra: 30 }, versiculo: "“Se o Senhor não edificar a casa, em vão trabalham os que a edificam.” (Salmos 127:1)" },
  { texto: "Abra uma carpintaria", ok: (e) => (e.predios.carpintaria ?? 0) >= 1, premio: { siclos: 10 }, versiculo: "“Não é este o carpinteiro, filho de Maria?” (Marcos 6:3)" },
  { texto: "Junte 100 siclos", ok: (e) => e.estoque.siclos >= 100, premio: { fe: 10 }, versiculo: "“Ajuntai tesouros no céu.” (Mateus 6:20)" },
  { texto: "Construa a sinagoga", ok: (e) => (e.predios.sinagoga ?? 0) >= 1, premio: { siclos: 50 }, versiculo: "“Alegrei-me quando me disseram: Vamos à casa do Senhor.” (Salmos 122:1)" },
  { texto: "Chegue a 40 moradores", ok: (e) => moradores(e) >= 40, premio: { fe: 30 }, versiculo: "“E tu, Belém... de ti sairá o Guia.” (Mateus 2:6)" },
  { texto: "Levante 5 trechos de muralha", ok: (e) => (e.predios.muralha ?? 0) >= 5, premio: { fe: 100 }, versiculo: "“Edifiquemos o muro de Jerusalém.” (Neemias 2:17)" },
];

type Estado = { estoque: Estoque; predios: Record<string, number>; missao: number; salvo: number };

const CHAVE = "vilarejo-belem-v1";
const inicial = (): Estado => ({ estoque: { trigo: 20, agua: 10, madeira: 20, pedra: 15, siclos: 0, fe: 0 }, predios: { casa: 1 }, missao: 0, salvo: Date.now() });
const moradores = (e: Estado) => (e.predios.casa ?? 0) * 4;
const custoDe = (p: Predio, qtd: number) => Object.fromEntries(Object.entries(p.custo).map(([k, v]) => [k, Math.ceil(v! * Math.pow(1.18, qtd))])) as Partial<Estoque>;
/** Cada morador trabalha: produção cresce com a população (até o limite de construções). */
const bonus = (e: Estado) => 1 + moradores(e) / 40;

function avancar(e: Estado, seg: number): Estado {
  const est = { ...e.estoque };
  const b = bonus(e);
  for (const p of PREDIOS) {
    const n = e.predios[p.id] ?? 0;
    if (!n) continue;
    const podeGastar = Object.entries(p.gasta ?? {}).every(([k, v]) => est[k as Recurso] >= v! * n * seg);
    if (!podeGastar) continue;
    for (const [k, v] of Object.entries(p.gasta ?? {})) est[k as Recurso] -= v! * n * seg;
    for (const [k, v] of Object.entries(p.produz ?? {})) est[k as Recurso] += v! * n * seg * b;
  }
  return { ...e, estoque: est, salvo: Date.now() };
}

function carregar(): Estado {
  try {
    const e = JSON.parse(localStorage.getItem(CHAVE) ?? "") as Estado;
    // Progresso enquanto esteve fora: até 2 horas
    const fora = Math.min(7200, (Date.now() - e.salvo) / 1000);
    return avancar(e, fora);
  } catch {
    return inicial();
  }
}

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : Math.floor(n).toString());

export default function Vilarejo() {
  const [e, setE] = useState<Estado>(carregar);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    const t = setInterval(() => setE((s) => avancar(s, 1)), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => localStorage.setItem(CHAVE, JSON.stringify(e)), [e]);

  const missao = MISSOES[e.missao];
  useEffect(() => {
    if (!missao || !missao.ok(e)) return;
    const t = setTimeout(() => {
      setE((s) => {
        const est = { ...s.estoque };
        for (const [k, v] of Object.entries(missao.premio)) est[k as Recurso] += v!;
        return { ...s, estoque: est, missao: s.missao + 1 };
      });
      setAviso(`✅ ${missao.texto}! ${missao.versiculo}`);
    }, 0);
    return () => clearTimeout(t);
  }, [e, missao]);

  const construir = (p: Predio) => {
    const qtd = e.predios[p.id] ?? 0;
    const c = custoDe(p, qtd);
    if (!Object.entries(c).every(([k, v]) => e.estoque[k as Recurso] >= v!)) return;
    const est = { ...e.estoque };
    for (const [k, v] of Object.entries(c)) est[k as Recurso] -= v!;
    setE({ ...e, estoque: est, predios: { ...e.predios, [p.id]: qtd + 1 } });
  };

  const coletar = (r: Recurso) => setE((s) => ({ ...s, estoque: { ...s.estoque, [r]: s.estoque[r] + 1 } }));
  const producao = (r: Recurso) => PREDIOS.reduce((n, p) => n + (p.produz?.[r] ?? 0) * (e.predios[p.id] ?? 0) * bonus(e) - (p.gasta?.[r] ?? 0) * (e.predios[p.id] ?? 0), 0);
  const total = Object.values(e.predios).reduce((a, b) => a + b, 0);

  return (
    <div>
      {/* Recursos */}
      <div className="sticky top-16 z-10 -mx-2 grid grid-cols-3 gap-2 rounded-2xl bg-amber-950/90 p-2 backdrop-blur sm:grid-cols-6">
        {RECURSOS.map((r) => (
          <div key={r.id} className="rounded-xl bg-white/10 px-2 py-1.5 text-center">
            <p className="text-lg font-bold">
              {r.emoji} {fmt(e.estoque[r.id])}
            </p>
            <p className="text-[11px] text-white/70">
              {r.nome} {producao(r.id) !== 0 && `${producao(r.id) > 0 ? "+" : ""}${producao(r.id).toFixed(1)}/s`}
            </p>
          </div>
        ))}
      </div>

      {/* A aldeia */}
      <div className="mt-4 rounded-3xl bg-gradient-to-b from-sky-300 via-amber-100 to-amber-300 p-5 text-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-titulo text-3xl tracking-wide">Belém · {moradores(e)} moradores</p>
          <p className="text-sm font-semibold">{total} construções</p>
        </div>
        <div className="mt-3 flex min-h-24 flex-wrap content-end gap-1 text-3xl leading-none" aria-label="Construções da aldeia">
          {PREDIOS.flatMap((p) => Array.from({ length: Math.min(e.predios[p.id] ?? 0, 12) }, (_, k) => <span key={`${p.id}${k}`} title={p.nome}>{p.emoji}</span>))}
          {e.estoque.fe >= 50 && <span title="Estrela de Belém" className="animate-pulse">⭐</span>}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm font-semibold">Trabalhar com as mãos:</span>
          {(["trigo", "agua", "madeira", "pedra"] as Recurso[]).map((r) => (
            <button key={r} onClick={() => coletar(r)} className="min-h-10 rounded-full bg-white/80 px-3 text-sm font-bold shadow active:scale-95">
              + {RECURSOS.find((x) => x.id === r)!.emoji}
            </button>
          ))}
        </div>
      </div>

      {/* Missão */}
      {missao ? (
        <p className="mt-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
          🎯 <strong>Missão:</strong> {missao.texto}
        </p>
      ) : (
        <p className="mt-4 rounded-2xl bg-emerald-500/20 p-4">🏆 Todas as missões cumpridas! Belém está próspera. Continue crescendo.</p>
      )}
      {aviso && (
        <button onClick={() => setAviso(null)} className="mt-3 w-full rounded-2xl bg-emerald-500 p-4 text-left font-semibold">
          {aviso} <span className="text-sm opacity-80">(toque para fechar)</span>
        </button>
      )}

      {/* Construções */}
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PREDIOS.map((p) => {
          const qtd = e.predios[p.id] ?? 0;
          const bloqueado = p.precisa && (e.predios[p.precisa.predio] ?? 0) < p.precisa.qtd;
          const c = custoDe(p, qtd);
          const pode = !bloqueado && Object.entries(c).every(([k, v]) => e.estoque[k as Recurso] >= v!);
          return (
            <li key={p.id} className={`flex flex-col rounded-2xl border p-4 ${bloqueado ? "border-white/10 opacity-50" : "border-white/20 bg-white/5"}`}>
              <p className="text-lg font-bold">
                {p.emoji} {p.nome} {qtd > 0 && <span className="text-white/60">×{qtd}</span>}
              </p>
              <p className="text-sm text-white/70">{p.texto}</p>
              {p.produz && <p className="mt-1 text-xs text-emerald-300">Produz {Object.entries(p.produz).map(([k, v]) => `${v}/s ${RECURSOS.find((r) => r.id === k)!.emoji}`).join(" + ")}</p>}
              {p.moradores && <p className="mt-1 text-xs text-emerald-300">+{p.moradores} moradores (todos produzem mais)</p>}
              <div className="mt-auto pt-3">
                {bloqueado ? (
                  <p className="text-xs">🔒 Precisa de {p.precisa!.qtd} × {PREDIOS.find((x) => x.id === p.precisa!.predio)!.nome}</p>
                ) : (
                  <button onClick={() => construir(p)} disabled={!pode} className="min-h-11 w-full rounded-full bg-amber-400 px-3 text-sm font-bold text-zinc-900 disabled:bg-white/15 disabled:text-white/60">
                    Construir · {Object.entries(c).map(([k, v]) => `${v} ${RECURSOS.find((r) => r.id === k)!.emoji}`).join(" ")}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-white/70">
        <p>O jogo salva sozinho neste aparelho e continua produzindo por até 2 horas enquanto você está fora.</p>
        <button
          onClick={() => {
            if (confirm("Recomeçar a aldeia do zero?")) setE(inicial());
          }}
          className="underline underline-offset-4"
        >
          Recomeçar
        </button>
      </div>
    </div>
  );
}
