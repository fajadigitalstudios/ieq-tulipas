"use client";

import { useEffect, useState } from "react";
import { embaralhar, recorde } from "./catalogo";

import { sortearNivel, type Nivel, type P } from "./banco-perguntas";

const PREMIOS = [1_000, 2_000, 3_000, 4_000, 5_000, 10_000, 20_000, 30_000, 40_000, 50_000, 100_000, 200_000, 300_000, 400_000, 500_000, 1_000_000];
const TEMPO = 40;
const brl = (n: number) => n.toLocaleString("pt-BR");

type Q = { p: string; ops: string[]; certa: number; ref: string };
const montar = ([p, ops, ref]: P): Q => {
  const ordem = embaralhar([0, 1, 2, 3]);
  return { p, ops: ordem.map((k) => ops[k]), certa: ordem.indexOf(0), ref };
};
const NOMES = ["fácil", "médio", "difícil"];
/** Perguntas que já caíram neste aparelho, da mais antiga para a mais recente. */
const VISTAS = "show-do-milhao:vistas";
const lerVistas = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(VISTAS) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
/** Cinco perguntas por nível, a do milhão e três de cada nível guardadas para os pulos. */
const sortearJogo = () => {
  const vistas = lerVistas();
  const niveis = ([1, 2, 3] as Nivel[]).map((x) => sortearNivel(x, 8, vistas));
  return { perguntas: [...niveis.flatMap((l) => l.slice(0, 5)), ...sortearNivel(4, 1, vistas)].map(montar), pulos: niveis.map((l) => l.slice(5)) };
};

export default function ShowDoMilhao() {
  const [sorteio] = useState(sortearJogo);
  const [jogo, setJogo] = useState(sorteio.perguntas);
  const [n, setN] = useState(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [confirmar, setConfirmar] = useState<number | null>(null);
  const [fora, setFora] = useState<number[]>([]);
  const [placas, setPlacas] = useState<number[] | null>(null);
  const [usou, setUsou] = useState({ cartas: false, placas: false, pulos: 3 });
  const [resta, setResta] = useState(TEMPO);
  const [fim, setFim] = useState<{ premio: number; motivo: string } | null>(null);
  const q = jogo[n];
  const ganho = n ? PREMIOS[n - 1] : 0;
  const errarLeva = n === 15 ? 0 : Math.floor(ganho / 2);

  const encerrar = (premio: number, motivo: string) => {
    setFim({ premio, motivo });
    recorde.salvar("show_do_milhao", premio);
  };

  useEffect(() => {
    try {
      localStorage.setItem(VISTAS, JSON.stringify([...lerVistas().filter((p) => p !== q.p), q.p]));
    } catch {
      // Navegação privada: só não lembra o que já caiu
    }
  }, [q.p]);

  useEffect(() => {
    if (fim || escolha !== null) return;
    if (resta <= 0) {
      const t = setTimeout(() => encerrar(errarLeva, "O tempo acabou."), 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setResta((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resta, escolha, fim]); // eslint-disable-line react-hooks/exhaustive-deps

  const responder = (k: number) => {
    setConfirmar(null);
    setEscolha(k);
    setTimeout(() => {
      if (k !== q.certa) return encerrar(errarLeva, "Resposta errada.");
      if (n === 15) return encerrar(PREMIOS[15], "Você ganhou o prêmio máximo!");
      setN(n + 1);
      setEscolha(null);
      setFora([]);
      setPlacas(null);
      setResta(TEMPO);
    }, 1800);
  };

  const usarCartas = () => {
    const erradas = embaralhar([0, 1, 2, 3].filter((k) => k !== q.certa));
    setFora(erradas.slice(0, 1 + Math.floor(Math.random() * 3)));
    setUsou((u) => ({ ...u, cartas: true }));
  };
  const usarPlacas = () => {
    // Quanto mais difícil, mais o público se divide
    const acerto = n < 5 ? 0.75 : n < 10 ? 0.55 : 0.4;
    const votos = [0, 1, 2, 3].map((k) => (fora.includes(k) ? 0 : k === q.certa ? acerto * 100 + Math.random() * 15 : Math.random() * 30));
    const soma = votos.reduce((a, b) => a + b, 0);
    setPlacas(votos.map((v) => Math.round((v / soma) * 100)));
    setUsou((u) => ({ ...u, placas: true }));
  };
  const pular = () => {
    const nova = sorteio.pulos[Math.floor(n / 5)][3 - usou.pulos];
    setJogo((j) => j.map((x, i) => (i === n ? montar(nova) : x)));
    setFora([]);
    setPlacas(null);
    setResta(TEMPO);
    setUsou((u) => ({ ...u, pulos: u.pulos - 1 }));
  };

  if (fim)
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 text-center text-zinc-900">
        <p className="text-sm font-bold uppercase tracking-widest text-zinc-500">{fim.motivo}</p>
        {escolha !== null && escolha !== q.certa && (
          <p className="mt-2 text-sm">
            A certa era <strong>{q.ops[q.certa]}</strong> {q.ref && `(${q.ref})`}
          </p>
        )}
        <p className="mt-3 font-titulo text-6xl tracking-wide">{brl(fim.premio)}</p>
        <p className="text-zinc-600">pontos de prêmio</p>
      </div>
    );

  const letra = ["A", "B", "C", "D"];
  return (
    <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-[1fr_220px]">
      <div>
        <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs font-bold sm:text-sm">
          <div className="rounded-xl bg-black/25 p-2">
            Errar<br />
            <span className="text-base text-red-300 sm:text-lg">{brl(errarLeva)}</span>
          </div>
          <div className="rounded-xl bg-black/25 p-2">
            Parar<br />
            <span className="text-base text-white sm:text-lg">{brl(ganho)}</span>
          </div>
          <div className="rounded-xl bg-amarelo p-2 text-zinc-900">
            Acertar<br />
            <span className="text-base sm:text-lg">{brl(PREMIOS[n])}</span>
          </div>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/15">
          <div className={`h-full transition-all duration-1000 ease-linear ${resta <= 10 ? "bg-red-500" : "bg-amarelo"}`} style={{ width: `${(resta / TEMPO) * 100}%` }} />
        </div>

        <div className="mt-4 rounded-3xl border-2 border-amarelo/60 bg-black/30 p-5 shadow-[0_0_40px_rgba(242,183,5,0.15)]">
          <p className="text-xs font-bold uppercase tracking-widest text-amarelo">
            Pergunta {n + 1} de 16 · {n === 15 ? "a pergunta do milhão" : `nível ${NOMES[Math.floor(n / 5)]}`}
          </p>
          <p className="mt-2 text-xl font-bold leading-snug sm:text-2xl">{q.p}</p>
        </div>

        <div className="mt-3 grid gap-2.5">
          {q.ops.map((o, k) => {
            const sumiu = fora.includes(k);
            const cor =
              escolha === null
                ? confirmar === k
                  ? "bg-amarelo text-zinc-900"
                  : "bg-white/10 hover:bg-white/20"
                : k === q.certa && escolha !== null
                  ? "animate-pulse bg-emerald-500"
                  : k === escolha
                    ? "bg-red-600"
                    : "bg-white/5 opacity-50";
            return (
              <button
                key={k}
                disabled={sumiu || escolha !== null}
                onClick={() => (confirmar === k ? responder(k) : setConfirmar(k))}
                className={`flex min-h-14 items-center gap-3 rounded-2xl px-4 text-left text-base font-semibold transition sm:text-lg ${sumiu ? "invisible" : cor}`}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-black/30 font-black">{letra[k]}</span>
                <span className="flex-1">{o}</span>
                {placas && !sumiu && <span className="text-sm font-black">{placas[k]}%</span>}
              </button>
            );
          })}
        </div>
        {confirmar !== null && escolha === null && <p className="mt-2 text-center text-sm font-semibold text-amarelo">Está certo disso? Toque de novo na letra {letra[confirmar]} para confirmar.</p>}

        <div className="mt-4 grid grid-cols-4 gap-2">
          <button disabled={usou.cartas || escolha !== null} onClick={usarCartas} className="min-h-14 rounded-2xl bg-white/10 px-2 text-xs font-bold disabled:opacity-30 sm:text-sm">
            Cartas
          </button>
          <button disabled={usou.placas || escolha !== null} onClick={usarPlacas} className="min-h-14 rounded-2xl bg-white/10 px-2 text-xs font-bold disabled:opacity-30 sm:text-sm">
            Universitários
          </button>
          <button disabled={!usou.pulos || escolha !== null || n === 15} onClick={pular} className="min-h-14 rounded-2xl bg-white/10 px-2 text-xs font-bold disabled:opacity-30 sm:text-sm">
            Pular ({usou.pulos})
          </button>
          <button disabled={escolha !== null} onClick={() => encerrar(ganho, "Você parou e levou o prêmio.")} className="min-h-14 rounded-2xl bg-red-600 px-2 text-xs font-bold disabled:opacity-30 sm:text-sm">
            Parar
          </button>
        </div>
      </div>

      <ol className="hidden flex-col-reverse gap-1 self-start rounded-3xl bg-black/30 p-3 text-sm lg:flex">
        {PREMIOS.map((p, i) => (
          <li key={p} className={`flex justify-between rounded-lg px-3 py-1 ${i === n ? "bg-amarelo font-black text-zinc-900" : i < n ? "text-white/40" : i === 15 ? "font-black text-amarelo" : ""}`}>
            <span>{i + 1}</span>
            <span>{brl(p)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
