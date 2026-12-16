"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { linkEmail, linkWhats, mensagemDaPagina } from "@/lib/whatsapp";

/** Link do WhatsApp da igreja com a mensagem pronta da página em que a pessoa está. */
export function WhatsContexto({ numero, padrao, className, children }: { numero: string; padrao?: string | null; className?: string; children: ReactNode }) {
  const caminho = usePathname();
  const href = linkWhats(numero, mensagemDaPagina(caminho, "", padrao)) ?? "#";
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(e) => {
        // na hora do clique já sabemos o título da página (nome do grupo, do curso…)
        e.currentTarget.href = linkWhats(numero, mensagemDaPagina(caminho, document.title, padrao)) ?? href;
      }}
    >
      {children}
    </a>
  );
}

/** E-mail da igreja com assunto e mensagem da página em que a pessoa está. */
export function EmailContexto({ email, className, children }: { email: string; className?: string; children: ReactNode }) {
  const caminho = usePathname();
  const href = linkEmail(email, caminho, "") ?? "#";
  return (
    <a href={href} className={className} onClick={(e) => { e.currentTarget.href = linkEmail(email, caminho, document.title) ?? href; }}>
      {children}
    </a>
  );
}
