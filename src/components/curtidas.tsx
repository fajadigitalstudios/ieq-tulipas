"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { alternarCurtida, minhasCurtidas } from "@/lib/acoes/curtidas";
import type { Midia } from "@/components/player";

type Ctx = { ids: Set<string>; logado: boolean | null; garantir: () => void; alternar: (m: Midia) => void };
const Contexto = createContext<Ctx | null>(null);

/** Guarda quais músicas a pessoa curtiu (carrega só quando alguma tela precisa). */
export function CurtidasProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [logado, setLogado] = useState<boolean | null>(null);
  const carregando = useRef(false);
  const router = useRouter();
  const caminho = usePathname();

  const garantir = useCallback(() => {
    if (carregando.current) return;
    carregando.current = true;
    minhasCurtidas().then((r) => {
      setLogado(r.logado);
      setIds(new Set(r.ids));
    });
  }, []);

  // ao entrar ou sair da conta, carrega de novo
  useEffect(() => {
    carregando.current = false;
  }, [caminho]);

  const alternar = useCallback(
    (m: Midia) => {
      if (m.provedor !== "youtube" || !m.id) return;
      if (logado === false) {
        router.push(`/entrar?voltar=${encodeURIComponent(caminho)}`);
        return;
      }
      const id = m.id;
      const tinha = ids.has(id);
      setIds((s) => {
        const n = new Set(s);
        if (tinha) n.delete(id);
        else n.add(id);
        return n;
      });
      alternarCurtida({ id, titulo: m.titulo, artista: m.subtitulo }).then((r) => {
        if (!r.ok) {
          setIds((s) => {
            const n = new Set(s);
            if (tinha) n.add(id);
            else n.delete(id);
            return n;
          });
          if (r.erro?.startsWith("Entre")) router.push(`/entrar?voltar=${encodeURIComponent(caminho)}`);
        }
      });
    },
    [ids, logado, router, caminho],
  );

  const valor = useMemo(() => ({ ids, logado, garantir, alternar }), [ids, logado, garantir, alternar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCurtidas() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useCurtidas fora do CurtidasProvider");
  return c;
}

/** Coração de curtir (vazio / cheio), como nos apps de música. */
export function BotaoCurtir({ midia, className = "", tamanho = "h-6 w-6" }: { midia: Midia; className?: string; tamanho?: string }) {
  const { ids, garantir, alternar } = useCurtidas();
  const caminho = usePathname();
  // recarrega ao mudar de página (ex.: depois de entrar na conta)
  useEffect(() => garantir(), [garantir, caminho]);
  if (midia.provedor !== "youtube" || !midia.id || caminho.startsWith("/kids")) return null;
  const curtida = ids.has(midia.id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        alternar(midia);
      }}
      aria-pressed={curtida}
      aria-label={curtida ? `Tirar ${midia.titulo} das minhas músicas` : `Curtir ${midia.titulo}`}
      title={curtida ? "Tirar das minhas músicas" : "Curtir: vai para Minhas músicas"}
      className={`flex shrink-0 items-center justify-center rounded-full transition active:scale-90 ${curtida ? "text-amarelo" : "text-white/60 hover:text-white"} ${className}`}
    >
      <svg viewBox="0 0 24 24" className={tamanho} fill={curtida ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
        <path d="M12 20.5c-4-3.1-8.5-6.6-8.5-11.2C3.5 6.1 5.9 4 8.5 4c1.6 0 2.8.8 3.5 2 .7-1.2 1.9-2 3.5-2 2.6 0 5 2.1 5 5.3 0 4.6-4.5 8.1-8.5 11.2z" />
      </svg>
    </button>
  );
}
