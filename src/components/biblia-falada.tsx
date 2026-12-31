"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icone } from "@/components/icone";
import { VOZ_DO_IDIOMA, idiomaDoSite } from "@/lib/idioma-site";

const VELOCIDADES = [0.8, 1, 1.2, 1.4];

/** Melhor voz do aparelho no idioma (as do Google e as "naturais" falam mais claro e mais alto). */
export function melhorVoz(lang: string) {
  const vozes = window.speechSynthesis?.getVoices() ?? [];
  const base = lang.split("-")[0].toLowerCase();
  const doIdioma = vozes.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(base));
  const exata = doIdioma.filter((v) => v.lang.toLowerCase().replace("_", "-") === lang.toLowerCase());
  const boa = (v: SpeechSynthesisVoice) => /google|natural|online|premium|enhanced|luciana|francisca|thalita/i.test(v.name);
  return exata.find(boa) ?? doIdioma.find(boa) ?? exata[0] ?? doIdioma[0];
}

/** Texto do versículo como está na tela (já traduzido, se a pessoa trocou o idioma), sem o número. */
function textoNaTela(id: string): string | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const copia = el.cloneNode(true) as HTMLElement;
  copia.querySelectorAll("button, a, sup").forEach((x) => x.remove());
  const t = copia.textContent?.replace(/\s+/g, " ").trim();
  return t || null;
}

/**
 * Bíblia falada: lê versículo por versículo com a voz do próprio celular (grátis, sem internet de áudio).
 * Mostra qual versículo está sendo lido, permite pausar, trocar a velocidade e tocar num versículo para começar dali.
 */
export function useBibliaFalada(versiculos: [number, string][], titulo: string, prefixo = "vf-") {
  const [atual, setAtual] = useState<number | null>(null);
  const [pausado, setPausado] = useState(false);
  const [velocidade, setVelocidade] = useState(1);
  const sessao = useRef(0);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  // Trocou o capítulo: para a leitura
  useEffect(() => {
    sessao.current++;
    window.speechSynthesis?.cancel();
  }, [versiculos]);

  const ler = useCallback(
    (desde: number, vel = velocidade) => {
      const s = window.speechSynthesis;
      if (!s) return;
      s.cancel();
      const minha = ++sessao.current;
      setPausado(false);
      setAtual(versiculos[Math.max(0, desde)]?.[0] ?? null);
      const falarIndice = (i: number) => {
        if (minha !== sessao.current) return;
        if (i >= versiculos.length) {
          setAtual(null);
          return;
        }
        const [n, original] = versiculos[i];
        // Site traduzido: lê o que está na tela, na voz do idioma escolhido
        const idioma = idiomaDoSite();
        const lang = VOZ_DO_IDIOMA[idioma] ?? "pt-BR";
        const texto = idioma === "pt" ? original : (textoNaTela(`${prefixo}${n}`) ?? original);
        const abertura = i === 0 && desde === 0 && idioma === "pt" ? `${titulo}. ` : "";
        const fala = new SpeechSynthesisUtterance(`${abertura}${texto}`);
        fala.lang = lang;
        fala.rate = vel;
        fala.volume = 1;
        fala.pitch = 1;
        const voz = melhorVoz(lang);
        if (voz) fala.voice = voz;
        fala.onstart = () => {
          if (minha !== sessao.current) return;
          setAtual(n);
          document.getElementById(`${prefixo}${n}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
        };
        fala.onend = () => falarIndice(i + 1);
        fala.onerror = () => minha === sessao.current && setAtual(null);
        s.speak(fala);
      };
      falarIndice(Math.max(0, desde));
    },
    [versiculos, titulo, velocidade, prefixo],
  );

  const parar = useCallback(() => {
    sessao.current++;
    window.speechSynthesis?.cancel();
    setAtual(null);
    setPausado(false);
  }, []);

  const pausarOuContinuar = useCallback(() => {
    const s = window.speechSynthesis;
    if (!s) return;
    if (pausado) {
      s.resume();
      setPausado(false);
    } else {
      s.pause();
      setPausado(true);
    }
  }, [pausado]);

  const trocarVelocidade = useCallback(() => {
    const nova = VELOCIDADES[(VELOCIDADES.indexOf(velocidade) + 1) % VELOCIDADES.length];
    setVelocidade(nova);
    if (atual != null) ler(versiculos.findIndex(([n]) => n === atual), nova);
  }, [velocidade, atual, ler, versiculos]);

  const lerDoVersiculo = useCallback((n: number) => ler(versiculos.findIndex(([v]) => v === n)), [ler, versiculos]);

  return { atual, pausado, velocidade, lendo: atual != null, ler, parar, pausarOuContinuar, trocarVelocidade, lerDoVersiculo };
}

export type ControleFalado = ReturnType<typeof useBibliaFalada>;

/** Barra de controles da Bíblia falada. */
export function ControlesFalados({ c, className = "" }: { c: ControleFalado; className?: string }) {
  if (!c.lendo)
    return (
      <button type="button" onClick={() => c.ler(0)} className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-texto px-5 text-sm font-semibold text-fundo ${className}`}>
        <Icone nome="som" className="h-5 w-5" /> Ouvir capítulo
      </button>
    );
  return (
    <div className={`inline-flex flex-wrap items-center gap-2 rounded-full bg-suave p-1.5 ${className}`} role="group" aria-label="Bíblia falada">
      <button type="button" onClick={c.pausarOuContinuar} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-texto px-4 text-sm font-semibold text-fundo">
        <Icone nome={c.pausado ? "som" : "pausa"} className="h-5 w-5" />
        {c.pausado ? "Continuar" : "Pausar"}
      </button>
      <button type="button" onClick={c.trocarVelocidade} className="min-h-10 rounded-full px-3 text-sm font-bold" aria-label="Velocidade da leitura">
        {String(c.velocidade).replace(".", ",")}×
      </button>
      <span className="px-1 text-sm text-apagado">Versículo {c.atual}</span>
      <span className="basis-full px-2 pb-1 text-xs text-apagado sm:hidden">Baixo? Aumente o volume de mídia do celular.</span>
      <button type="button" onClick={c.parar} className="grid h-10 w-10 place-items-center rounded-full" aria-label="Parar leitura">
        <Icone nome="fechar" className="h-5 w-5" />
      </button>
    </div>
  );
}

/** Texto bíblico com a Bíblia falada: o versículo lido fica destacado; tocar no número começa a ouvir dali. */
export function TextoFalado({ versiculos, titulo }: { versiculos: [number, string][]; titulo: string }) {
  const c = useBibliaFalada(versiculos, titulo);
  return (
    <div>
      <div className="sticky top-16 z-10 flex justify-start py-2">
        <ControlesFalados c={c} className="shadow-sm" />
      </div>
      {/* Como na Bíblia: um versículo por linha, com o número na frente */}
      <div className="texto-biblia mt-2 space-y-1">
        {versiculos.map(([n, t]) => (
          <p key={n} id={`vf-${n}`} data-v={n} className={`scroll-mt-32 rounded-lg px-2 py-1 transition-colors ${c.atual === n ? "bg-amarelo-claro" : ""}`}>
            <button type="button" onClick={(e) => (e.stopPropagation(), c.lerDoVersiculo(n))} className="mr-2 align-super text-xs font-bold text-apagado hover:text-texto" aria-label={`Ouvir a partir do versículo ${n}`}>
              {n}
            </button>
            {t}
          </p>
        ))}
      </div>
    </div>
  );
}

/** "Ouvir capítulo" na Bíblia: lê os versículos que estão na tela (qualquer versão) e destaca o que está sendo lido. */
export function OuvirCapitulo({ titulo }: { titulo: string }) {
  const [versiculos, setVersiculos] = useState<[number, string][]>([]);
  const c = useBibliaFalada(versiculos, titulo, "v");
  const { ler, atual } = c;
  const pedido = useRef(false);

  // Destaca o versículo lido direto na página
  useEffect(() => {
    if (atual == null) return;
    const el = document.getElementById(`v${atual}`);
    el?.classList.add("bg-amarelo-claro");
    return () => el?.classList.remove("bg-amarelo-claro");
  }, [atual]);

  // Começa a ler assim que os versículos forem lidos da tela
  useEffect(() => {
    if (pedido.current && versiculos.length) {
      pedido.current = false;
      ler(0);
    }
  }, [versiculos, ler]);

  function comecar() {
    const lista: [number, string][] = [];
    document.querySelectorAll<HTMLElement>(".texto-biblia [data-v]").forEach((el) => {
      const n = Number(el.dataset.v);
      const copia = el.cloneNode(true) as HTMLElement;
      copia.querySelector("a")?.remove();
      const texto = copia.textContent?.replace(/\s+/g, " ").trim();
      if (n && texto) lista.push([n, texto]);
    });
    if (!lista.length) return;
    pedido.current = true;
    setVersiculos(lista);
  }

  if (!c.lendo)
    return (
      <button type="button" onClick={comecar} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-texto px-5 text-sm font-semibold text-fundo">
        <Icone nome="som" className="h-5 w-5" /> Ouvir capítulo
      </button>
    );
  return <ControlesFalados c={c} />;
}
