"use client";

import { useEffect, useState } from "react";
import { MoldeJogo, embaralhar, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";

/** Desenho da Arca de Noé (feito aqui mesmo, sem imagem de fora). */
const CENA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
<rect width="300" height="300" fill="#7dd3fc"/>
<circle cx="250" cy="55" r="30" fill="#fde047"/>
<g fill="none" stroke-width="10">
<path d="M20 170 A130 130 0 0 1 280 170" stroke="#ef4444"/><path d="M32 170 A118 118 0 0 1 268 170" stroke="#f97316"/>
<path d="M44 170 A106 106 0 0 1 256 170" stroke="#facc15"/><path d="M56 170 A94 94 0 0 1 244 170" stroke="#22c55e"/>
<path d="M68 170 A82 82 0 0 1 232 170" stroke="#3b82f6"/><path d="M80 170 A70 70 0 0 1 220 170" stroke="#8b5cf6"/></g>
<rect y="215" width="300" height="85" fill="#2563eb"/>
<path d="M45 190 H255 L230 245 H70 Z" fill="#92400e"/>
<rect x="95" y="150" width="110" height="42" fill="#b45309"/>
<path d="M85 152 L150 118 L215 152 Z" fill="#7c2d12"/>
<rect x="138" y="162" width="24" height="30" fill="#451a03"/>
<text x="62" y="212" font-size="30">🦒</text><text x="200" y="212" font-size="30">🐘</text>
<text x="108" y="182" font-size="22">🕊️</text>
<path d="M0 250 Q25 238 50 250 T100 250 T150 250 T200 250 T250 250 T300 250" stroke="#bfdbfe" stroke-width="5" fill="none"/>
</svg>`;
const FUNDO = `url("data:image/svg+xml,${encodeURIComponent(CENA)}")`;
const TAMANHOS = [2, 3];

function misturar(lado: number) {
  const base = Array.from({ length: lado * lado }, (_, i) => i);
  let m = embaralhar(base);
  while (m.every((v, i) => v === i)) m = embaralhar(base);
  return m;
}

function QuebraCabeca({ onReiniciar }: PropsJogo) {
  const [nivel, setNivel] = useState(0);
  const lado = TAMANHOS[Math.min(nivel, TAMANHOS.length - 1)];
  const [pecas, setPecas] = useState(() => misturar(TAMANHOS[0]));
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const montado = pecas.every((v, i) => v === i);
  const venceu = nivel >= TAMANHOS.length;

  useEffect(() => {
    if (!montado || venceu) return;
    comemorar();
    falar("Você montou a arca de Noé!");
    const t = setTimeout(() => {
      const prox = nivel + 1;
      setNivel(prox);
      if (prox < TAMANHOS.length) setPecas(misturar(TAMANHOS[prox]));
    }, 1800);
    return () => clearTimeout(t);
  }, [montado, venceu, nivel]);

  function tocar(i: number) {
    if (montado) return;
    if (escolhida === null) {
      som.toque();
      return setEscolhida(i);
    }
    if (escolhida !== i) {
      setPecas((p) => {
        const n = [...p];
        [n[escolhida], n[i]] = [n[i], n[escolhida]];
        return n;
      });
      som.toque();
    }
    setEscolhida(null);
  }

  return (
    <MoldeJogo
      titulo="Quebra-cabeça da Arca"
      instrucao="Toque numa peça e depois em outra para trocar de lugar. Monte a arca de Noé!"
      chaveInstrucao={nivel}
      venceu={venceu}
      mensagemVitoria="Deus cuidou de Noé e dos animais!"
      onReiniciar={onReiniciar}
    >
      {!venceu && (
        <>
          <div className="mx-auto grid aspect-square w-full max-w-sm gap-1 rounded-2xl bg-stone-200 p-1" style={{ gridTemplateColumns: `repeat(${lado}, 1fr)` }}>
            {pecas.map((peca, i) => (
              <button
                key={`${lado}-${i}`}
                type="button"
                onClick={() => tocar(i)}
                aria-label={`Peça ${i + 1}`}
                className={`rounded-lg transition ${escolhida === i ? "scale-95 ring-4 ring-amarelo" : ""}`}
                style={{
                  backgroundImage: FUNDO,
                  backgroundSize: `${lado * 100}% ${lado * 100}%`,
                  backgroundPosition: `${((peca % lado) / (lado - 1)) * 100}% ${(Math.floor(peca / lado) / (lado - 1)) * 100}%`,
                }}
              />
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center gap-3">
            <span className="font-semibold text-apagado">Modelo:</span>
            <span className="h-20 w-20 rounded-lg" style={{ backgroundImage: FUNDO, backgroundSize: "cover" }} aria-hidden="true" />
            <span className="font-semibold text-apagado">· Fase {nivel + 1} de {TAMANHOS.length}</span>
          </div>
        </>
      )}
    </MoldeJogo>
  );
}

export default comRodadas(QuebraCabeca);
