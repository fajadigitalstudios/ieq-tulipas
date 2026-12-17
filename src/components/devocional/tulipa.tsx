/** A tulipa que cresce a cada devocional concluído (estágio 0 a 10). */
export function TulipaCrescendo({ estagio, className = "h-48 w-48" }: { estagio: number; className?: string }) {
  const e = Math.max(0, Math.min(10, estagio));
  const caule = e === 0 ? 0 : 18 + e * 7; // altura do caule
  const topo = 150 - caule;
  const abertura = e >= 10 ? 1 : e >= 8 ? 0.6 : e >= 6 ? 0.3 : 0;
  return (
    <svg viewBox="0 0 160 190" className={className} role="img" aria-label={`Tulipa no estágio ${e} de 10`}>
      {/* terra */}
      <ellipse cx="80" cy="166" rx="58" ry="12" className="fill-amber-900/25" />
      <path d="M30 160 Q80 140 130 160 L126 176 Q80 186 34 176 Z" className="fill-amber-800/70" />
      {e === 0 && <ellipse cx="80" cy="152" rx="7" ry="5" className="fill-amber-950" />}
      {e > 0 && (
        <g className="transition-all duration-700">
          <path d={`M80 152 C 78 ${152 - caule / 2}, 82 ${152 - caule / 2}, 80 ${topo}`} strokeWidth="5" strokeLinecap="round" fill="none" className="stroke-emerald-600" />
          {e >= 2 && <path d={`M80 140 C 58 132, 52 116, 56 ${Math.max(96, 140 - e * 6)} C 66 118, 74 126, 80 136`} className="fill-emerald-500" />}
          {e >= 4 && <path d={`M80 128 C 104 120, 110 104, 106 ${Math.max(84, 128 - e * 5)} C 96 106, 88 114, 80 124`} className="fill-emerald-600" />}
          {e >= 3 && e < 6 && <ellipse cx="80" cy={topo - 6} rx="6" ry="9" className="fill-emerald-400" />}
          {e >= 6 && (
            <g transform={`translate(80 ${topo})`}>
              <path d={`M0 4 C ${-14 - abertura * 10} -2, ${-16 - abertura * 12} -22, ${-10 - abertura * 10} -34 C -4 -22, -2 -14, 0 -10 Z`} className="fill-vermelho" />
              <path d={`M0 4 C ${14 + abertura * 10} -2, ${16 + abertura * 12} -22, ${10 + abertura * 10} -34 C 4 -22, 2 -14, 0 -10 Z`} className="fill-vermelho" />
              <path d="M0 4 C -9 -4, -8 -26, 0 -38 C 8 -26, 9 -4, 0 4 Z" className="fill-red-500" />
              {e >= 10 && <circle cx="0" cy="-16" r="3" className="fill-amarelo" />}
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
