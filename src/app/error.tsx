"use client";

import { useEffect } from "react";
import { Container, Titulo, botaoForm } from "@/components/ui";

/** Quando uma página quebra: tentar de novo ou descer até o botão de avisar, no fim da página. */
export default function ErroNaPagina({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <Container className="py-16 text-center">
      <Titulo>Algo não funcionou</Titulo>
      <p className="mt-3 text-apagado">Tente de novo. Se continuar, avise a gente pelo WhatsApp no botão “Avisar um problema”, aqui embaixo.</p>
      <button type="button" onClick={() => retry()} className={`${botaoForm} mt-6`}>
        Tentar de novo
      </button>
    </Container>
  );
}
