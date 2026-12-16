/**
 * Selo "Faz parte da comunidade": um carimbo de passaporte.
 * Só a administração da igreja coloca (no painel).
 */
export function SeloComunidade({ tamanho = 64, className = "" }: { tamanho?: number; className?: string }) {
  return (
    <span className={`inline-block -rotate-12 text-vermelho ${className}`} title="Faz parte da comunidade IEQ Tulipas" role="img" aria-label="Selo: faz parte da comunidade IEQ Tulipas">
      <svg width={tamanho} height={tamanho} viewBox="0 0 100 100" aria-hidden>
        <defs>
          <path id="selo-arco-cima" d="M 16 50 A 34 34 0 0 1 84 50" />
          <path id="selo-arco-baixo" d="M 14 50 A 36 36 0 0 0 86 50" />
        </defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.5 2" />
        <text fill="currentColor" fontSize="10.5" fontWeight="800" letterSpacing="1.6" fontFamily="var(--font-titulo), system-ui">
          <textPath href="#selo-arco-cima" startOffset="50%" textAnchor="middle">
            COMUNIDADE
          </textPath>
        </text>
        <text fill="currentColor" fontSize="9" fontWeight="800" letterSpacing="1.4" fontFamily="var(--font-titulo), system-ui">
          <textPath href="#selo-arco-baixo" startOffset="50%" textAnchor="middle" dominantBaseline="hanging">
            IEQ TULIPAS
          </textPath>
        </text>
        <path d="M33 51 l11 11 l23 -25" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** Versão pequena, em linha com o texto. */
export function SeloComunidadeMini() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border-2 border-dashed border-vermelho px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-vermelho">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
      Faz parte da comunidade
    </span>
  );
}
