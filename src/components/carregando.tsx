"use client";

import { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";

/** Barra no alto da tela, na hora do toque: a pessoa vê que funcionou enquanto a página chega. */
export function Carregando() {
  const { pending } = useLinkStatus();
  return pending ? createPortal(<span aria-hidden className="barra-carregando" data-carregando />, document.body) : null;
}
