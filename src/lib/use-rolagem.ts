"use client";

import { useEffect, useState } from "react";

/** Rola a página devagar e segura a tela acesa enquanto a pessoa toca. */
export function useRolagem() {
  const [rolando, setRolando] = useState(false);
  const [vel, setVel] = useState(2);

  useEffect(() => {
    if (!rolando) return;
    let trava: { release(): Promise<void> } | null = null;
    let vivo = true;
    navigator.wakeLock
      ?.request("screen")
      .then((t) => {
        if (vivo) trava = t;
        else void t.release();
      })
      .catch(() => {});
    let resto = 0;
    const relogio = setInterval(() => {
      resto += vel * 0.35;
      const px = Math.floor(resto);
      if (!px) return;
      resto -= px;
      window.scrollBy({ top: px, behavior: "instant" });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) setRolando(false);
    }, 40);
    return () => {
      vivo = false;
      clearInterval(relogio);
      trava?.release().catch(() => {});
    };
  }, [rolando, vel]);

  return { rolando, setRolando, vel, setVel };
}
