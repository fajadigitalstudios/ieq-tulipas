import { urlArte } from "@/lib/artes";

const MASCARA = "linear-gradient(to top, black 30%, rgba(0,0,0,0.55) 60%, transparent 100%)";

/**
 * Paisagem ilustrada no fundo de um topo de página (o topo precisa de `relative isolate overflow-hidden`).
 * Aparece de baixo para cima e some no alto, para o texto continuar legível.
 */
export function Paisagem({ arte, className = "opacity-80" }: { arte: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={urlArte(arte, 1200)}
      alt=""
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-bottom ${className}`}
      style={{ maskImage: MASCARA, WebkitMaskImage: MASCARA }}
    />
  );
}
