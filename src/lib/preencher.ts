"use client";

import { useEffect, useRef } from "react";

/** Conversa entre os campos do formulário do painel: um campo pede, o outro se preenche. */
type Pedido = { nome: string; valor: unknown };
const EVENTO = "painel:preencher";

export const preencherCampo = (nome: string, valor: unknown) => window.dispatchEvent(new CustomEvent<Pedido>(EVENTO, { detail: { nome, valor } }));

export function useAoPreencher<T>(nome: string, fazer: (valor: T) => void) {
  const atual = useRef(fazer);
  useEffect(() => {
    atual.current = fazer;
  });
  useEffect(() => {
    const ouvir = (e: Event) => {
      const d = (e as CustomEvent<Pedido>).detail;
      if (d.nome === nome) atual.current(d.valor as T);
    };
    window.addEventListener(EVENTO, ouvir);
    return () => window.removeEventListener(EVENTO, ouvir);
  }, [nome]);
}
