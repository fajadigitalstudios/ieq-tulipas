"use client";

import { useEffect, useState } from "react";
import { MoldeJogo, botaoKids, embaralhar, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Fase } from "./sombras";

const ANIMAIS: [string, string][] = [["🦁", "leão"], ["🐘", "elefante"], ["🦒", "girafa"], ["🐑", "ovelha"], ["🐪", "camelo"], ["🐻", "urso"], ["🦓", "zebra"], ["🐒", "macaco"], ["🐇", "coelho"], ["🐢", "tartaruga"]];
/** Quantos pares em cada fase. */
const FASES = [3, 4, 6, 8];
const distribuir = (fase: number) => embaralhar(embaralhar(ANIMAIS.map((_, i) => i)).slice(0, FASES[fase]).flatMap((par) => [{ id: par * 2, par }, { id: par * 2 + 1, par }]));

function Memoria({ onReiniciar }: PropsJogo) {
  const [fase, setFase] = useState(0);
  const [cartas, setCartas] = useState(() => distribuir(0));
  const [abertas, setAbertas] = useState<number[]>([]);
  const [achados, setAchados] = useState<number[]>([]);

  useEffect(() => {
    if (abertas.length !== 2) return;
    const [a, b] = abertas.map((i) => cartas[i]);
    const t = setTimeout(() => {
      if (a.par === b.par) {
        setAchados((x) => [...x, a.par]);
        comemorar();
        falar("Achou o par!", ANIMAIS[a.par][1]);
      } else som.erro();
      setAbertas([]);
    }, 900);
    return () => clearTimeout(t);
  }, [abertas, cartas]);

  // Achou todos: vem a próxima fase, com mais bichos.
  const completa = achados.length === cartas.length / 2;
  const ultima = fase === FASES.length - 1;
  useEffect(() => {
    if (!completa || ultima) return;
    const t = setTimeout(() => {
      setFase(fase + 1);
      setCartas(distribuir(fase + 1));
      setAchados([]);
    }, 2000);
    return () => clearTimeout(t);
  }, [completa, ultima, fase]);

  function virar(i: number) {
    if (abertas.length === 2 || abertas.includes(i) || achados.includes(cartas[i].par)) return;
    som.toque();
    falar(ANIMAIS[cartas[i].par][1]);
    setAbertas((x) => [...x, i]);
  }

  return (
    <MoldeJogo
      titulo="Memória da Arca"
      instrucao="Os animais entraram na arca de dois em dois! Vire as cartas e encontre os pares."
      venceu={completa && ultima}
      mensagemVitoria="Todos os animais estão na arca!"
      onReiniciar={onReiniciar}
    >
      <div className={`grid gap-3 ${cartas.length > 12 ? "grid-cols-4" : cartas.length === 8 ? "grid-cols-2 min-[360px]:grid-cols-4" : "grid-cols-3"} sm:grid-cols-4`} key={fase}>
        {cartas.map((c, i) => {
          const visivel = abertas.includes(i) || achados.includes(c.par);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => virar(i)}
              aria-label={visivel ? ANIMAIS[c.par][1] : "Carta virada"}
              className={`${botaoKids} aspect-square ${cartas.length === 6 || cartas.length === 12 ? "text-6xl" : "text-5xl"} sm:text-7xl ${visivel ? (achados.includes(c.par) ? "bg-green-100" : "bg-amber-50") : "bg-azul"}`}
            >
              {visivel ? <span className="kids-aparecer">{ANIMAIS[c.par][0]}</span> : <span className="text-4xl text-white/80">⛵</span>}
            </button>
          );
        })}
      </div>
      <Fase atual={fase} total={FASES.length} />
    </MoldeJogo>
  );
}

export default comRodadas(Memoria);
