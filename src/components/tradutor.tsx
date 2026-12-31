"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Icone } from "@/components/icone";

/**
 * Tradutor do site inteiro (Google Tradutor no navegador da pessoa).
 * O script só é carregado depois que alguém escolhe outro idioma.
 * Áreas privadas (pedidos, rascunhos, painel, perfil) ficam fora da tradução.
 */
export const IDIOMAS = [
  { cod: "pt", nome: "Português", bandeira: "🇧🇷" },
  { cod: "en", nome: "English", bandeira: "🇺🇸" },
  { cod: "es", nome: "Español", bandeira: "🇪🇸" },
  { cod: "fr", nome: "Français", bandeira: "🇫🇷" },
  { cod: "it", nome: "Italiano", bandeira: "🇮🇹" },
  { cod: "de", nome: "Deutsch", bandeira: "🇩🇪" },
  { cod: "ht", nome: "Kreyòl ayisyen", bandeira: "🇭🇹" },
  { cod: "ru", nome: "Русский", bandeira: "🇷🇺" },
  { cod: "ar", nome: "العربية", bandeira: "🇸🇦" },
  { cod: "zh-CN", nome: "中文", bandeira: "🇨🇳" },
  { cod: "ja", nome: "日本語", bandeira: "🇯🇵" },
  { cod: "ko", nome: "한국어", bandeira: "🇰🇷" },
] as const;

/** Rotas que nunca passam pelo tradutor automático. */
const PRIVADAS = ["/painel", "/perfil", "/estudar/meus-documentos", "/entrar", "/cadastro", "/esqueci-senha", "/redefinir-senha"];

function lerIdioma(): string {
  const m = document.cookie.match(/(?:^|; )googtrans=\/pt\/([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "pt";
}

function gravarCookie(valor: string | null) {
  const exp = valor ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  const v = valor ?? "";
  const host = location.hostname;
  document.cookie = `googtrans=${v}; path=/${exp}`;
  // O Google também grava no domínio-pai: limpa nos dois
  if (host.includes(".")) document.cookie = `googtrans=${v}; path=/; domain=.${host}${exp}`;
}

let carregado = false;
function carregarGoogle() {
  if (carregado) return;
  carregado = true;
  protegerReact();
  const alvo = document.createElement("div");
  alvo.id = "google_translate_element";
  alvo.style.display = "none";
  document.body.appendChild(alvo);
  (window as unknown as Record<string, unknown>).iniciarTradutor = () => {
    const g = (window as unknown as { google: { translate: { TranslateElement: new (o: object, id: string) => unknown } } }).google;
    new g.translate.TranslateElement({ pageLanguage: "pt", autoDisplay: false }, "google_translate_element");
  };
  const s = document.createElement("script");
  s.src = "https://translate.google.com/translate_a/element.js?cb=iniciarTradutor";
  s.async = true;
  document.body.appendChild(s);
}

/** O tradutor troca textos da página; isso evita que o React quebre ao atualizar. */
function protegerReact() {
  const remover = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, filho: T): T {
    if (filho.parentNode !== this) return filho;
    return remover.call(this, filho) as T;
  };
  const inserir = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, novo: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return novo;
    return inserir.call(this, novo, ref) as T;
  };
}

const nada = () => () => {};

/** Liga o tradutor em toda página quando há idioma escolhido e protege as áreas privadas. */
export function Tradutor() {
  const caminho = usePathname();
  useEffect(() => {
    const main = document.getElementById("conteudo");
    const privada = PRIVADAS.some((p) => caminho.startsWith(p));
    main?.classList.toggle("notranslate", privada);
    main?.setAttribute("translate", privada ? "no" : "yes");
    if (lerIdioma() !== "pt") carregarGoogle();
  }, [caminho]);
  return null;
}

export function SeletorIdioma({ compacto = false, semTitulo = false, onEscolher }: { compacto?: boolean; semTitulo?: boolean; onEscolher?: () => void }) {
  const atual = useSyncExternalStore(nada, lerIdioma, () => "pt");
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);
  const idioma = IDIOMAS.find((i) => i.cod === atual) ?? IDIOMAS[0];

  const escolher = (cod: string) => {
    setAberto(false);
    onEscolher?.();
    if (cod === atual) return;
    gravarCookie(cod === "pt" ? null : `/pt/${cod}`);
    location.reload();
  };

  if (!compacto) {
    return (
      <div className="notranslate" translate="no">
        {!semTitulo && <p className="mb-2 text-sm font-bold text-apagado">Idioma do site</p>}
        <ul className="grid grid-cols-2 gap-2">
          {IDIOMAS.map((i) => (
            <li key={i.cod}>
              <button
                onClick={() => escolher(i.cod)}
                className={`flex min-h-11 w-full items-center gap-2 rounded-xl border px-3 text-left text-sm font-semibold ${i.cod === atual ? "border-texto bg-texto text-fundo" : "border-linha"}`}
              >
                <span aria-hidden>{i.bandeira}</span> {i.nome}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div ref={caixa} className="notranslate relative" translate="no">
      <button
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-label={`${idioma.cod.slice(0, 2).toUpperCase()}, idioma ${idioma.nome}. Trocar`}
        className="flex h-10 items-center gap-1.5 rounded-full border border-linha px-3 text-sm font-semibold"
      >
        <Icone nome="globo" className="h-4 w-4" />
        <span className="uppercase">{idioma.cod.slice(0, 2)}</span>
      </button>
      {aberto && (
        <ul className="absolute right-0 z-50 mt-2 max-h-[70vh] w-56 overflow-auto rounded-2xl border border-linha bg-fundo p-2 shadow-xl">
            {IDIOMAS.map((i) => (
              <li key={i.cod}>
                <button
                  onClick={() => escolher(i.cod)}
                  className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-suave ${i.cod === atual ? "bg-suave" : ""}`}
                >
                  <span aria-hidden>{i.bandeira}</span> {i.nome}
                  {i.cod === atual && <span className="ml-auto">✓</span>}
                </button>
              </li>
            ))}
          </ul>
      )}
    </div>
  );
}
