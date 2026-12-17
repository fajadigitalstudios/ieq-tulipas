/**
 * Artes de fundo no estilo "paisagem ilustrada": céu em degradê, sol ou lua,
 * camadas de montanhas/colinas e detalhes (tulipas, estrelas, pássaros, mar).
 * Tudo gerado em SVG, sem fotos: leve, nítido em qualquer tela e sem direitos de imagem.
 */

type Camada = { cor: string; tipo: "montanha" | "colina" | "mar"; base: number; amp: number; semente: number };
type Cena = {
  nome: string;
  ceu: string[];
  astro?: { x: number; y: number; r: number; cor: string; brilho: string };
  estrelas?: boolean;
  passaros?: boolean;
  tulipas?: string;
  camadas: Camada[];
  /** Cor do texto que fica bem por cima: claro (branco) ou escuro. */
  tinta: "claro" | "escuro";
};

export const ARTES: Cena[] = [
  {
    nome: "Amanhecer dourado",
    ceu: ["#1e3a8a", "#f59e0b", "#fde68a"],
    astro: { x: 290, y: 300, r: 46, cor: "#fff7d6", brilho: "#fcd34d" },
    passaros: true,
    camadas: [
      { cor: "#7c8fb8", tipo: "montanha", base: 320, amp: 70, semente: 3 },
      { cor: "#4b5f8f", tipo: "colina", base: 370, amp: 40, semente: 7 },
      { cor: "#2b3a63", tipo: "colina", base: 420, amp: 30, semente: 11 },
    ],
    tinta: "claro",
  },
  {
    nome: "Campo de tulipas",
    ceu: ["#7cc3f5", "#cfe8fb", "#fff4d6"],
    astro: { x: 110, y: 150, r: 34, cor: "#fffbea", brilho: "#fde68a" },
    tulipas: "#e11d48",
    camadas: [
      { cor: "#9cc9a3", tipo: "colina", base: 330, amp: 35, semente: 5 },
      { cor: "#6fae7c", tipo: "colina", base: 375, amp: 28, semente: 9 },
      { cor: "#3f8a55", tipo: "colina", base: 425, amp: 18, semente: 13 },
    ],
    tinta: "escuro",
  },
  {
    nome: "Montanhas ao entardecer",
    ceu: ["#312e81", "#a855f7", "#fda4af"],
    astro: { x: 200, y: 285, r: 52, cor: "#ffe4e6", brilho: "#fb7185" },
    camadas: [
      { cor: "#a07bc4", tipo: "montanha", base: 300, amp: 95, semente: 2 },
      { cor: "#6d4b9a", tipo: "montanha", base: 350, amp: 70, semente: 8 },
      { cor: "#3b2463", tipo: "colina", base: 420, amp: 30, semente: 14 },
    ],
    tinta: "claro",
  },
  {
    nome: "Noite estrelada",
    ceu: ["#020617", "#1e1b4b", "#3b3a7a"],
    astro: { x: 300, y: 120, r: 30, cor: "#f8fafc", brilho: "#c7d2fe" },
    estrelas: true,
    camadas: [
      { cor: "#2e2f6b", tipo: "montanha", base: 340, amp: 80, semente: 4 },
      { cor: "#1c1d4a", tipo: "colina", base: 400, amp: 35, semente: 10 },
      { cor: "#0d0e2b", tipo: "colina", base: 445, amp: 20, semente: 16 },
    ],
    tinta: "claro",
  },
  {
    nome: "Mar calmo",
    ceu: ["#0284c7", "#7dd3fc", "#e0f2fe"],
    astro: { x: 280, y: 170, r: 36, cor: "#ffffff", brilho: "#fef9c3" },
    passaros: true,
    camadas: [
      { cor: "#5b9fc8", tipo: "colina", base: 330, amp: 22, semente: 6 },
      { cor: "#2f7fb3", tipo: "mar", base: 360, amp: 6, semente: 12 },
      { cor: "#1d5f8f", tipo: "mar", base: 420, amp: 8, semente: 18 },
    ],
    tinta: "claro",
  },
  {
    nome: "Pôr do sol",
    ceu: ["#7f1d1d", "#f97316", "#fcd34d"],
    astro: { x: 200, y: 320, r: 70, cor: "#fff1c2", brilho: "#fb923c" },
    passaros: true,
    camadas: [
      { cor: "#b45309", tipo: "colina", base: 350, amp: 30, semente: 1 },
      { cor: "#7c2d12", tipo: "colina", base: 395, amp: 26, semente: 15 },
      { cor: "#431407", tipo: "colina", base: 440, amp: 18, semente: 19 },
    ],
    tinta: "claro",
  },
  {
    nome: "Neblina verde",
    ceu: ["#dbeafe", "#ecfdf5", "#f7fee7"],
    camadas: [
      { cor: "#c7dccb", tipo: "montanha", base: 280, amp: 90, semente: 21 },
      { cor: "#9dc2a6", tipo: "montanha", base: 330, amp: 75, semente: 22 },
      { cor: "#6a9e78", tipo: "montanha", base: 385, amp: 55, semente: 23 },
      { cor: "#3e7351", tipo: "colina", base: 440, amp: 22, semente: 24 },
    ],
    tinta: "escuro",
  },
  {
    nome: "Deserto florido",
    ceu: ["#fcd34d", "#fde68a", "#fff7ed"],
    astro: { x: 120, y: 200, r: 40, cor: "#fffbeb", brilho: "#fbbf24" },
    tulipas: "#db2777",
    camadas: [
      { cor: "#f2b56b", tipo: "colina", base: 340, amp: 30, semente: 25 },
      { cor: "#de8e45", tipo: "colina", base: 385, amp: 26, semente: 26 },
      { cor: "#b8692b", tipo: "colina", base: 435, amp: 16, semente: 27 },
    ],
    tinta: "escuro",
  },
  {
    nome: "Aurora rosa",
    ceu: ["#fbcfe8", "#fce7f3", "#fff7ed"],
    astro: { x: 260, y: 230, r: 44, cor: "#ffffff", brilho: "#fbcfe8" },
    passaros: true,
    camadas: [
      { cor: "#f3b6cf", tipo: "colina", base: 330, amp: 40, semente: 28 },
      { cor: "#e08fb4", tipo: "colina", base: 380, amp: 32, semente: 29 },
      { cor: "#b85a8a", tipo: "colina", base: 430, amp: 20, semente: 30 },
    ],
    tinta: "escuro",
  },
  {
    nome: "Lago na montanha",
    ceu: ["#1e40af", "#60a5fa", "#dbeafe"],
    astro: { x: 90, y: 130, r: 28, cor: "#ffffff", brilho: "#bfdbfe" },
    camadas: [
      { cor: "#7aa2d6", tipo: "montanha", base: 290, amp: 100, semente: 31 },
      { cor: "#3f6fb0", tipo: "montanha", base: 330, amp: 60, semente: 32 },
      { cor: "#5d8fd0", tipo: "mar", base: 380, amp: 3, semente: 33 },
      { cor: "#22447a", tipo: "colina", base: 450, amp: 14, semente: 34 },
    ],
    tinta: "claro",
  },
  {
    nome: "Campo de trigo",
    ceu: ["#fde68a", "#fef3c7", "#fffbeb"],
    astro: { x: 300, y: 190, r: 48, cor: "#ffffff", brilho: "#fde047" },
    passaros: true,
    camadas: [
      { cor: "#e9c46a", tipo: "colina", base: 330, amp: 34, semente: 35 },
      { cor: "#d4a340", tipo: "colina", base: 380, amp: 28, semente: 36 },
      { cor: "#a8741f", tipo: "colina", base: 430, amp: 20, semente: 37 },
    ],
    tinta: "escuro",
  },
  {
    nome: "Crepúsculo",
    ceu: ["#0c4a6e", "#7c3aed", "#f0abfc"],
    astro: { x: 130, y: 260, r: 32, cor: "#fdf4ff", brilho: "#f0abfc" },
    estrelas: true,
    camadas: [
      { cor: "#6b4fa8", tipo: "montanha", base: 330, amp: 60, semente: 38 },
      { cor: "#3d2f7a", tipo: "mar", base: 380, amp: 6, semente: 39 },
      { cor: "#241a52", tipo: "mar", base: 435, amp: 8, semente: 40 },
    ],
    tinta: "claro",
  },
];

export const TOTAL_ARTES = ARTES.length;

/** Gerador pseudoaleatório fixo (mesma semente = mesmo desenho). */
function aleatorio(semente: number) {
  let s = semente * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Largura do desenho (400 = retrato 4:5; maior = faixa larga para topos de página). */
let L = 400;
const A = 500;

function caminho(c: Camada) {
  const r = aleatorio(c.semente);
  if (c.tipo === "montanha") {
    const pts: string[] = [`M0 ${A}`, `L0 ${c.base}`];
    let x = 0;
    while (x < L) {
      const passo = 40 + r() * 60;
      const pico = c.base - c.amp * (0.4 + r() * 0.6);
      pts.push(`L${(x + passo / 2).toFixed(0)} ${pico.toFixed(0)}`);
      x += passo;
      pts.push(`L${Math.min(x, L).toFixed(0)} ${(c.base - r() * c.amp * 0.25).toFixed(0)}`);
    }
    pts.push(`L${L} ${A}Z`);
    return pts.join(" ");
  }
  // colina e mar: curva suave somando ondas
  const f1 = 1 + r() * 2;
  const f2 = 2 + r() * 3;
  const fase = r() * Math.PI * 2;
  const pts: string[] = [`M0 ${A}`];
  for (let x = 0; x <= L; x += 10) {
    const t = (x / 400) * Math.PI;
    const y = c.base - c.amp * (0.6 * Math.sin(t * f1 + fase) + 0.4 * Math.sin(t * f2 + fase * 2));
    pts.push(`L${x} ${y.toFixed(1)}`);
  }
  pts.push(`L${L} ${A}Z`);
  return pts.join(" ");
}

function tulipas(cor: string) {
  const r = aleatorio(99);
  const partes: string[] = [];
  for (let i = 0; i < Math.round((34 * L) / 400); i++) {
    const x = r() * L;
    const y = 440 + r() * 60;
    const s = 0.6 + ((y - 440) / 60) * 0.7;
    partes.push(
      `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})"><path d="M0 0 L0 -26" stroke="#2f6b3f" stroke-width="2.4"/><path d="M-7 -26 Q-8 -38 -3 -40 L0 -34 L3 -40 Q8 -38 7 -26 Q0 -20 -7 -26Z" fill="${cor}"/></g>`,
    );
  }
  return partes.join("");
}

function estrelas() {
  const r = aleatorio(7);
  return Array.from({ length: Math.round((60 * L) / 400) }, () => `<circle cx="${(r() * L).toFixed(0)}" cy="${(r() * 280).toFixed(0)}" r="${(0.5 + r() * 1.4).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join("");
}

function passaros() {
  return [
    [90, 110, 1],
    [120, 95, 0.8],
    [150, 120, 0.7],
  ]
    .map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-10 0 Q-5 -6 0 0 Q5 -6 10 0" fill="none" stroke="#1f2937" stroke-width="2" opacity="0.55"/>`)
    .join("");
}

/** SVG completo da arte `n`. Padrão 4:5; com `largura` maior vira faixa larga (mesma altura). */
export function svgArte(n: number, largura = 400) {
  L = largura;
  const escala = largura / 400;
  const c = ARTES[((n % TOTAL_ARTES) + TOTAL_ARTES) % TOTAL_ARTES];
  const id = `a${n}`;
  const paradas = c.ceu.map((cor, i) => `<stop offset="${(i / (c.ceu.length - 1)) * 100}%" stop-color="${cor}"/>`).join("");
  const astro = c.astro
    ? `<circle cx="${c.astro.x * escala}" cy="${c.astro.y}" r="${c.astro.r * 2.6}" fill="url(#${id}b)"/><circle cx="${c.astro.x * escala}" cy="${c.astro.y}" r="${c.astro.r}" fill="${c.astro.cor}"/>`
    : "";
  const brilho = c.astro
    ? `<radialGradient id="${id}b"><stop offset="0%" stop-color="${c.astro.brilho}" stop-opacity="0.75"/><stop offset="100%" stop-color="${c.astro.brilho}" stop-opacity="0"/></radialGradient>`
    : "";
  const camadas = c.camadas.map((k) => `<path d="${caminho(k)}" fill="${k.cor}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${A}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1">${paradas}</linearGradient>${brilho}</defs><rect width="${L}" height="${A}" fill="url(#${id}c)"/>${c.estrelas ? estrelas() : ""}${astro}${c.passaros ? passaros() : ""}${camadas}${c.tulipas ? tulipas(c.tulipas) : ""}</svg>`;
}

/** Arte como endereço de imagem (serve em <img> e no canvas). */
export const urlArte = (n: number, largura = 400) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgArte(n, largura))}`;

export const tintaArte = (n: number) => ARTES[((n % TOTAL_ARTES) + TOTAL_ARTES) % TOTAL_ARTES].tinta;

/** Número da arte de uma data (muda todo dia). */
export function arteDaData(data: string) {
  let h = 0;
  for (const ch of data) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % TOTAL_ARTES;
}
