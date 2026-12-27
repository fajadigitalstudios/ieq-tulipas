import { Fragment, type ReactNode } from "react";
import Link from "@/components/link";

/** Markdown simples e seguro (sem HTML): títulos ##/###, listas "- " e "1. ", **negrito**, *itálico* ou _itálico_, [link](/pagina) só para dentro do site, parágrafos. */
function inline(texto: string): ReactNode[] {
  const partes = texto.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\b_[^_]+_\b|\[[^\]]+\]\(\/(?![/\\])[^)\s]*\))/g);
  return partes.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (/^([*_]).+\1$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
    const link = /^\[([^\]]+)\]\((\/[^)]*)\)$/.exec(p);
    if (link) return <Link key={i} href={link[2]} className="font-semibold underline underline-offset-2">{link[1]}</Link>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function Markdown({ texto, className = "" }: { texto: string | null | undefined; className?: string }) {
  if (!texto) return null;
  const blocos = texto.replace(/\r/g, "").split(/\n{2,}/);
  return (
    <div className={`conteudo-md ${className}`}>
      {blocos.map((bloco, i) => {
        const linhas = bloco.split("\n");
        if (linhas.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i}>
              {linhas.map((l, j) => (
                <li key={j}>{inline(l.slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (linhas.every((l) => /^\d+\. /.test(l))) {
          return (
            <ol key={i} className="list-decimal space-y-2 pl-6">
              {linhas.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>
              ))}
            </ol>
          );
        }
        return (
          <Fragment key={i}>
            {linhas.map((l, j) => {
              if (l.startsWith("### ")) return <h3 key={j}>{inline(l.slice(4))}</h3>;
              if (l.startsWith("## ")) return <h2 key={j}>{inline(l.slice(3))}</h2>;
              if (l.startsWith("- ")) return <ul key={j}><li>{inline(l.slice(2))}</li></ul>;
              if (l.startsWith("> ")) return <blockquote key={j} className="my-4 rounded-2xl bg-suave px-4 py-3">{inline(l.slice(2))}</blockquote>;
              return l.trim() ? <p key={j}>{inline(l)}</p> : null;
            })}
          </Fragment>
        );
      })}
    </div>
  );
}
