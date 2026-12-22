import Link from "next/link";
import type { ReactNode } from "react";
import { BotaoFavorito } from "@/components/favoritos";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 ${className}`}>{children}</div>;
}

export function Titulo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h1 className={`font-titulo text-5xl leading-none tracking-wide sm:text-6xl ${className}`}>{children}</h1>;
}

export function Subtitulo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-titulo text-3xl tracking-wide sm:text-4xl ${className}`}>{children}</h2>;
}

/** Cabeçalho padrão das páginas internas. */
export function TopoPagina({ titulo, resumo, voltar, children }: { titulo: string; resumo?: string | null; voltar?: { href: string; rotulo: string }; children?: ReactNode }) {
  return (
    <header className="secao-escura">
      <Container className="py-10 sm:py-14">
        {voltar && (
          <Link href={voltar.href} className="mb-3 inline-block text-sm font-medium text-apagado hover:text-texto">
            ← {voltar.rotulo}
          </Link>
        )}
        <div className="flex items-start justify-between gap-3">
          <Titulo>{titulo}</Titulo>
          <BotaoFavorito titulo={titulo} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-linha px-3 text-sm font-semibold" />
        </div>
        {resumo && <p className="mt-3 max-w-2xl text-lg text-apagado">{resumo}</p>}
        {children}
      </Container>
    </header>
  );
}

export function Botao({ href, children, variante = "cheio", className = "", externo }: { href: string; children: ReactNode; variante?: "cheio" | "contorno" | "claro"; className?: string; externo?: boolean }) {
  const estilos = {
    cheio: "bg-texto text-fundo hover:bg-zinc-800",
    contorno: "border-2 border-texto text-texto hover:bg-texto hover:text-fundo",
    claro: "bg-fundo text-texto hover:bg-zinc-200",
  }[variante];
  const cls = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold transition-colors ${estilos} ${className}`;
  if (externo) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function Cartao({ href, titulo, texto, rotulo, children, className = "" }: { href?: string; titulo: string; texto?: string | null; rotulo?: string; children?: ReactNode; className?: string }) {
  const corpo = (
    <>
      {rotulo && <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-apagado">{rotulo}</span>}
      <h3 className="text-lg font-bold leading-snug">{titulo}</h3>
      {texto && <p className="mt-1 text-sm text-apagado">{texto}</p>}
      {children}
    </>
  );
  const cls = `block rounded-2xl border border-linha bg-fundo p-5 transition hover:border-texto ${className}`;
  return href ? (
    <Link href={href} className={cls}>
      {corpo}
    </Link>
  ) : (
    <div className={cls}>{corpo}</div>
  );
}

export function Grade({ children, colunas = 3, rolar = false }: { children: ReactNode; colunas?: 2 | 3 | 4; rolar?: boolean }) {
  const c = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[colunas];
  // No celular, "rolar" vira uma fileira que desliza para o lado
  if (rolar)
    return (
      <div className={`-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 [&>*]:w-[78%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-auto ${c}`}>
        {children}
      </div>
    );
  return <div className={`grid gap-4 ${c}`}>{children}</div>;
}

export function Selo({ children, cor = "zinc" }: { children: ReactNode; cor?: "zinc" | "vermelho" | "verde" | "amarelo" | "azul" }) {
  const c = {
    zinc: "bg-zinc-100 text-zinc-700",
    vermelho: "bg-red-100 text-red-800",
    verde: "bg-green-100 text-green-800",
    amarelo: "bg-amber-100 text-amber-900",
    azul: "bg-blue-100 text-blue-800",
  }[cor];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${c}`}>{children}</span>;
}

/** Aviso de que o conteúdo é demonstração e aguarda validação da igreja. */
export function AvisoDemo({ mostrar = true, texto }: { mostrar?: boolean; texto?: string }) {
  if (!mostrar) return null;
  return (
    <div role="note" className="border-b border-amber-200 bg-amber-50 text-amber-900">
      <Container className="py-2 text-sm">
        <strong>Conteúdo de demonstração.</strong> {texto ?? "Aguardando validação da igreja antes de publicar."}
      </Container>
    </div>
  );
}

/** Seção ainda não pronta (entra numa próxima etapa). */
export function EmConstrucao({ titulo, texto, etapa }: { titulo: string; texto: string; etapa?: number }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-linha p-8 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-apagado">{etapa ? `Etapa ${etapa}` : "Em construção"}</p>
      <h3 className="mt-2 font-titulo text-3xl tracking-wide">{titulo}</h3>
      <p className="mx-auto mt-2 max-w-md text-apagado">{texto}</p>
    </div>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl bg-suave p-6 text-center text-apagado">{children}</p>;
}

export function Secao({ titulo, children, acao, className = "" }: { titulo?: string; children: ReactNode; acao?: { href: string; rotulo: string }; className?: string }) {
  return (
    <section className={`py-8 sm:py-10 ${className}`}>
      <Container>
        {titulo && (
          <div className="mb-5 flex items-end justify-between gap-4">
            <Subtitulo>{titulo}</Subtitulo>
            {acao && (
              <Link href={acao.href} className="shrink-0 text-sm font-semibold underline-offset-4 hover:underline">
                {acao.rotulo} →
              </Link>
            )}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}

export const campo =
  "w-full rounded-xl border border-linha bg-fundo px-4 py-3 text-base outline-none focus:border-texto";
export const botaoForm =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-texto px-6 font-semibold text-fundo transition-colors hover:bg-zinc-800 disabled:opacity-50";
