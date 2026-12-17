"use client";

import { useSyncExternalStore } from "react";
import { legendasYoutube } from "@/lib/idioma-site";

const nada = () => () => {};

/** Vídeo do YouTube que liga as legendas no idioma escolhido no tradutor do site. */
export function IframeYoutube({ id, titulo, extra = "", allow, loading, className }: { id: string; titulo: string; extra?: string; allow: string; loading?: "lazy"; className?: string }) {
  const params = useSyncExternalStore(nada, () => new URLSearchParams(Object.entries(legendasYoutube()).map(([k, v]) => [k, String(v)])).toString(), () => "");
  return <iframe src={`https://www.youtube-nocookie.com/embed/${id}?rel=0${extra}${params ? `&${params}` : ""}`} title={titulo} allow={allow} loading={loading} className={className} />;
}
