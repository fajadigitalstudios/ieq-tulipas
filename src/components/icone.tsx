import { desenhos, type NomeIcone } from "@/components/icones-desenho";

export type { NomeIcone };

/** Ícone no traço do logotipo. Herda a cor do texto (currentColor). */
export function Icone({ nome, className = "h-6 w-6", titulo }: { nome: NomeIcone; className?: string; titulo?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="butt"
      strokeLinejoin="miter"
      className={`shrink-0 ${className}`}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
      dangerouslySetInnerHTML={{ __html: desenhos[nome] }}
    />
  );
}

/**
 * As cores do site vêm dos quatro quadrantes do símbolo:
 * vermelho (cruz · Salvador), amarelo (pomba · Espírito Santo),
 * azul (cálice · Médico), roxo (coroa · Rei que voltará).
 * Cada área do site usa o tom do quadrante que combina com ela.
 */
export type Tom = "vermelho" | "amarelo" | "azul" | "roxo" | "verde" | "escuro" | "neutro" | "ouro";

export const tons: Record<Tom, { selo: string; cartao: string; destaque: string }> = {
  vermelho: { selo: "bg-vermelho-claro text-vermelho", cartao: "bg-vermelho-claro", destaque: "text-vermelho" },
  amarelo: { selo: "bg-amarelo-claro text-amarelo-escuro", cartao: "bg-amarelo-claro", destaque: "text-amarelo-escuro" },
  azul: { selo: "bg-azul-claro text-azul", cartao: "bg-azul-claro", destaque: "text-azul" },
  roxo: { selo: "bg-roxo-claro text-roxo", cartao: "bg-roxo-claro", destaque: "text-roxo" },
  // Fora dos quadrantes: só na trilha de Empreendedorismo
  verde: { selo: "bg-verde-claro text-verde-escuro", cartao: "bg-verde-claro", destaque: "text-verde-escuro" },
  escuro: { selo: "bg-texto text-amarelo [--icone-corte:var(--texto)]", cartao: "bg-texto text-fundo", destaque: "text-amarelo" },
  ouro: { selo: "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]", cartao: "bg-amarelo text-zinc-900", destaque: "text-zinc-900" },
  neutro: { selo: "bg-suave text-texto [--icone-corte:var(--suave)]", cartao: "bg-suave", destaque: "text-texto" },
};

/** Ícone dentro de um quadrado arredondado, no tom da área. */
export function Selo({ nome, tom = "neutro", tamanho = "md", className = "" }: { nome: NomeIcone; tom?: Tom; tamanho?: "sm" | "md" | "lg"; className?: string }) {
  const caixa = { sm: "h-10 w-10 rounded-xl", md: "h-14 w-14 rounded-2xl", lg: "h-16 w-16 rounded-2xl" }[tamanho];
  const icone = { sm: "h-5 w-5", md: "h-7 w-7", lg: "h-8 w-8" }[tamanho];
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${caixa} ${tons[tom].selo} ${className}`} aria-hidden>
      <Icone nome={nome} className={icone} />
    </span>
  );
}
