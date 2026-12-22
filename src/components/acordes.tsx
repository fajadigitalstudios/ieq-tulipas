"use client";

import { useEffect, useState } from "react";
import { Icone } from "@/components/icone";
import { tocarNota } from "@/components/kids/kit";
import { usePlayer } from "@/components/player";
import { campo } from "@/components/ui";
import { acordesDoTom, falar, lerTom, notasTeclado, notasViolao, noViolao, SEQUENCIAS, TOM, type Acorde } from "@/lib/acordes";

type Instrumento = "violao" | "teclado";
type Jeito = "batida" | "dedilhado";

// Oito tempos por acorde. Dedilhado do violão: P polegar, I indicador, M médio, A anelar.
const TEMPOS: Record<Instrumento, Record<Jeito, string[]>> = {
  violao: { batida: ["↓", "", "↓", "↑", "", "↑", "↓", "↑"], dedilhado: ["P", "I", "M", "A", "M", "I", "M", "I"] },
  teclado: { batida: ["●", "", "●", "", "●", "", "●", ""], dedilhado: ["1", "3", "5", "3", "1", "3", "5", "3"] },
};
const CORDA: Record<string, number> = { I: 3, M: 4, A: 5 };
const RITMOS: [string, number][] = [["Devagar", 60], ["Normal", 80], ["Rápido", 104]];
const LARGURA = 9; // rem de cada acorde na esteira
const frequencia = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Quais cordas (ou teclas) soam em cada tempo. */
function soam(ac: Acorde, inst: Instrumento, jeito: Jeito, tempo: number): number[] {
  const sinal = TEMPOS[inst][jeito][tempo];
  if (!sinal) return [];
  if (inst === "teclado") return jeito === "batida" ? [0, 1, 2] : [{ "1": 0, "3": 1, "5": 2 }[sinal] ?? 0];
  const cordas = noViolao(ac).trastes.flatMap((t, i) => (t === null ? [] : [i]));
  if (jeito === "dedilhado") return [CORDA[sinal] ?? cordas[0]];
  return sinal === "↑" ? cordas.slice(-4).reverse() : cordas;
}

function tocarSom(ac: Acorde, inst: Instrumento, quais: number[]) {
  const notas = inst === "violao" ? notasViolao(noViolao(ac)) : notasTeclado(ac);
  quais.forEach((i, k) => notas[i] != null && tocarNota(frequencia(notas[i]), 1.3, "triangle", k * 0.018, quais.length > 1 ? 0.09 : 0.2));
}

function Violao({ ac, ativas }: { ac: Acorde; ativas: number[] }) {
  const { trastes, dedos } = noViolao(ac);
  const alto = Math.max(...trastes.map((t) => t ?? 0));
  const base = alto > 4 ? Math.min(...trastes.filter((t): t is number => !!t)) : 1;
  const x = (i: number) => 22 + i * 16;
  const y = (t: number) => 26 + (t - base) * 22 + 11;
  const barra = dedos.flatMap((d, i) => (d === 1 ? [i] : []));
  return (
    <svg viewBox="0 0 120 122" className="w-full" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={22} x2={102} y1={26 + i * 22} y2={26 + i * 22} stroke="currentColor" strokeWidth={i === 0 && base === 1 ? 5 : 1.2} opacity={i === 0 && base === 1 ? 1 : 0.45} />
      ))}
      {trastes.map((t, i) => (
        <g key={i}>
          <line x1={x(i)} x2={x(i)} y1={26} y2={114} stroke={ativas.includes(i) ? "var(--azul-tinta)" : "currentColor"} strokeWidth={ativas.includes(i) ? 5 : 2.4 - i * 0.25} />
          {!t && (
            <text x={x(i)} y={16} textAnchor="middle" fontSize={13} fontWeight={700} fill="currentColor">
              {t === null ? "×" : "○"}
            </text>
          )}
        </g>
      ))}
      {base > 1 && (
        <text x={12} y={y(base) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="currentColor">
          {base}ª
        </text>
      )}
      {barra.length > 1 && <line x1={x(barra[0])} x2={x(barra.at(-1)!)} y1={y(base)} y2={y(base)} stroke="var(--azul)" strokeWidth={14} strokeLinecap="round" />}
      {trastes.map((t, i) =>
        t ? (
          <g key={i}>
            <circle cx={x(i)} cy={y(t)} r={8} fill="var(--azul)" />
            <text x={x(i)} y={y(t) + 4} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#fff">
              {dedos[i]}
            </text>
          </g>
        ) : null,
      )}
    </svg>
  );
}

const BRANCAS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19]; // do dó até o sol seguinte
const PRETAS = [1, 3, 6, 8, 10, 13, 15, 18];

function Teclado({ ac, ativas }: { ac: Acorde; ativas: number[] }) {
  const notas = notasTeclado(ac).map((n) => n - 60);
  const tecla = (n: number, preta: boolean) => {
    const i = notas.indexOf(n);
    const w = preta ? 7 : 10;
    const x = preta ? BRANCAS.filter((b) => b < n).length * 10 - 3.5 : BRANCAS.indexOf(n) * 10;
    const viva = i >= 0 && ativas.includes(i);
    return (
      <g key={n}>
        <rect x={x} y={viva ? 32 : 30} width={w} height={preta ? 36 : 60} rx={1.5} fill={i >= 0 ? "var(--azul)" : preta ? "#18181b" : "#fff"} stroke={viva ? "var(--amarelo)" : "#71717a"} strokeWidth={viva ? 2.5 : 0.6} />
        {i >= 0 && (
          <text x={x + w / 2} y={preta ? 60 : 84} textAnchor="middle" fontSize={8} fontWeight={700} fill="#fff">
            {[1, 3, 5][i]}
          </text>
        )}
      </g>
    );
  };
  return (
    <svg viewBox="0 0 120 122" className="w-full" aria-hidden>
      {BRANCAS.map((n) => tecla(n, false))}
      {PRETAS.map((n) => tecla(n, true))}
    </svg>
  );
}

/**
 * Onde vai cada dedo, com os acordes deslizando no tempo e com som.
 * shortcut: mostra os acordes do tom, não os da gravação; para seguir a música de verdade é preciso a cifra autorizada em louvores.cifra.
 */
export function Acordes({ tom: tomInicial = null, aoTocar }: { tom?: string | null; aoTocar?: (tocando: boolean) => void }) {
  const [inst, setInst] = useState<Instrumento>("violao");
  const [jeito, setJeito] = useState<Jeito>("batida");
  const [tom, setTom] = useState(() => lerTom(tomInicial));
  const [seq, setSeq] = useState(0);
  const [ritmo, setRitmo] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [passo, setPasso] = useState(0);
  const { fechar } = usePlayer();
  const acordes = acordesDoTom(tom);
  const caminho = SEQUENCIAS[seq][1];
  const tempo = passo % 8;
  const volta = Math.floor(passo / 8);
  const Desenho = inst === "violao" ? Violao : Teclado;

  useEffect(() => {
    if (!tocando) return;
    const lista = acordesDoTom(tom);
    let n = 0;
    const bater = () => {
      const ac = lista[SEQUENCIAS[seq][1][Math.floor(n / 8) % 4]];
      tocarSom(ac, inst, soam(ac, inst, jeito, n % 8));
      setPasso(n++);
    };
    const relogio = setInterval(bater, 30000 / RITMOS[ritmo][1]);
    return () => clearInterval(relogio);
  }, [tocando, tom, seq, inst, jeito, ritmo]);

  const alternar = () => {
    if (!tocando) fechar(); // o som da música atrapalha o do acorde
    setPasso(0);
    setTocando(!tocando);
    aoTocar?.(!tocando);
  };
  const escolha = (ativo: boolean) => `min-h-11 flex-1 rounded-full px-3 font-bold transition ${ativo ? "bg-azul text-white" : "bg-fundo hover:bg-linha"}`;

  return (
    <section aria-label="Acordes" className="rounded-3xl rounded-br-lg bg-suave p-4">
      {!tocando && (
        <div className="mb-4 space-y-3">
          <div role="group" aria-label="Instrumento" className="flex gap-2">
            <button type="button" aria-pressed={inst === "violao"} onClick={() => setInst("violao")} className={escolha(inst === "violao")}>
              Violão
            </button>
            <button type="button" aria-pressed={inst === "teclado"} onClick={() => setInst("teclado")} className={escolha(inst === "teclado")}>
              Teclado
            </button>
          </div>
          <div role="group" aria-label="Jeito de tocar" className="flex gap-2">
            <button type="button" aria-pressed={jeito === "batida"} onClick={() => setJeito("batida")} className={escolha(jeito === "batida")}>
              Batida
            </button>
            <button type="button" aria-pressed={jeito === "dedilhado"} onClick={() => setJeito("dedilhado")} className={escolha(jeito === "dedilhado")}>
              Dedilhado
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <label className="text-sm font-semibold">
              Tom
              <select value={tom} onChange={(e) => setTom(Number(e.target.value))} className={`${campo} mt-1`}>
                {TOM.map((t, i) => (
                  <option key={t} value={i}>
                    {t} ({falar(t)})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Velocidade
              <select value={ritmo} onChange={(e) => setRitmo(Number(e.target.value))} className={`${campo} mt-1`}>
                {RITMOS.map(([r], i) => (
                  <option key={r} value={i}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold max-sm:col-span-2">
              Sequência
              <select value={seq} onChange={(e) => setSeq(Number(e.target.value))} className={`${campo} mt-1`}>
                {SEQUENCIAS.map(([, p], i) => (
                  <option key={i} value={i}>
                    {p.map((k) => acordes[k].nome).join(" · ")}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
      <div className="relative overflow-hidden" style={{ height: `${LARGURA + 2}rem` }} role="img" aria-label={`Acordes: ${caminho.map((k) => acordes[k].extenso).join(", ")}`}>
        {[0, 1, 2, 3, 4].map((k) => {
          const v = volta + k - 1; // o que saiu, o de agora e os que vêm
          if (v < 0) return null;
          const ac = acordes[caminho[v % 4]];
          return (
            <div key={v} className={`absolute top-0 rounded-2xl p-2 text-center transition-transform duration-500 ease-out motion-reduce:transition-none ${k === 1 ? "bg-fundo" : "opacity-60"}`} style={{ width: `${LARGURA}rem`, transform: `translateX(${(k - 1) * (LARGURA + 0.5)}rem)` }}>
              <span translate="no" className="notranslate block text-2xl font-extrabold leading-none">{ac.nome}</span>
              <Desenho ac={ac} ativas={tocando && k === 1 ? soam(ac, inst, jeito, tempo) : []} />
            </div>
          );
        })}
      </div>
      <div aria-hidden className="mt-3 grid grid-cols-8 gap-1">
        {TEMPOS[inst][jeito].map((s, i) => (
          <span key={i} className={`grid h-9 place-items-center rounded-lg text-lg font-bold ${tocando && i === tempo ? "bg-amarelo text-zinc-900" : "bg-fundo"}`}>
            {s || "·"}
          </span>
        ))}
      </div>
      <button type="button" onClick={alternar} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-texto font-bold text-fundo">
        <Icone nome={tocando ? "pausa" : "play"} className="h-5 w-5" /> {tocando ? "Parar" : aoTocar ? "Tocar e rolar a letra" : "Tocar"}
      </button>
      {!tocando && (
        <>
          <p className="mt-4 text-sm">
            {inst === "violao"
              ? "Dedos da mão esquerda: 1 indicador, 2 médio, 3 anelar, 4 mindinho. ○ corda solta. × não toque essa corda."
              : "Dedos da mão direita: 1 polegar, 3 médio, 5 mindinho."}
            {inst === "violao" && (jeito === "batida" ? " ↓ desce a mão, ↑ sobe." : " Na mão direita: P polegar, I indicador, M médio, A anelar.")}
          </p>
          <p className="mt-4 font-bold">Os acordes deste tom</p>
          <p className="text-sm text-apagado">Toque em um para ouvir.</p>
          <ul className="mt-2 grid grid-cols-3 gap-2">
            {acordes.map((ac) => (
              <li key={ac.nome}>
                <button type="button" onClick={() => tocarSom(ac, inst, soam(ac, inst, "batida", 0))} aria-label={`Ouvir ${ac.extenso}`} className="w-full rounded-2xl bg-fundo p-2 transition active:scale-95">
                  <span translate="no" className="notranslate block text-xl font-extrabold leading-none">{ac.nome}</span>
                  <Desenho ac={ac} ativas={[]} />
                  <span className="block text-xs leading-tight">{ac.extenso}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
