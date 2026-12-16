"use client";

import type { ReactNode } from "react";

/** Botão de envio que pergunta antes (para ações sem volta). */
export function BotaoConfirmar({ pergunta, className, children }: { pergunta: string; className?: string; children: ReactNode }) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!confirm(pergunta)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
