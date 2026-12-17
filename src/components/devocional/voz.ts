"use client";

import { useCallback, useEffect, useState } from "react";

/** Lê um texto em voz alta com a voz do próprio celular (português). */
export function useVoz() {
  const [falando, setFalando] = useState(false);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const parar = useCallback(() => {
    window.speechSynthesis?.cancel();
    setFalando(false);
  }, []);

  const falar = useCallback((texto: string) => {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const limpo = texto.replace(/[#*_>`]/g, "").replace(/\n{2,}/g, ". ");
    const fala = new SpeechSynthesisUtterance(limpo);
    fala.lang = "pt-BR";
    fala.rate = 0.95;
    const voz = s.getVoices().find((v) => v.lang.toLowerCase().startsWith("pt"));
    if (voz) fala.voice = voz;
    fala.onend = () => setFalando(false);
    fala.onerror = () => setFalando(false);
    setFalando(true);
    s.speak(fala);
  }, []);

  const alternar = useCallback((texto: string) => (falando ? parar() : falar(texto)), [falando, falar, parar]);

  return { falando, falar, parar, alternar };
}
