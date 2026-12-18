/** Desenhos para colorir (feitos aqui mesmo). Grade 400×400; cada parte é uma área que recebe cor. */
export type Parte = { d: string; t?: string };
export type Desenho = { slug: string; nome: string; partes: Parte[]; linhas?: string[]; pontos?: string[] };

const circ = (x: number, y: number, r: number) => elip(x, y, r, r);
const elip = (x: number, y: number, a: number, b: number) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
const ret = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const faixa = (x: number, y: number, r1: number, r2: number) => `M${x - r1} ${y}A${r1} ${r1} 0 0 1 ${x + r1} ${y}L${x + r2} ${y}A${r2} ${r2} 0 0 0 ${x - r2} ${y}z`;
/** Forma fofinha: lã da ovelha, juba, nuvem, copa de árvore. */
function fofo(x: number, y: number, a: number, b: number, n: number) {
  const p = Array.from({ length: n }, (_, i) => [x + a * Math.cos((i / n) * 2 * Math.PI), y + b * Math.sin((i / n) * 2 * Math.PI)]);
  const r = (Math.PI * (a + b)) / n / 1.7;
  const f = (v: number) => v.toFixed(1);
  return `M${f(p[0][0])} ${f(p[0][1])}` + [...p.slice(1), p[0]].map(([u, v]) => `A${f(r)} ${f(r)} 0 0 1 ${f(u)} ${f(v)}`).join("") + "z";
}
function estrela(x: number, y: number, r: number) {
  return "M" + Array.from({ length: 10 }, (_, i) => { const k = i % 2 ? r * 0.45 : r; const g = (i * Math.PI) / 5 - Math.PI / 2; return `${(x + k * Math.cos(g)).toFixed(1)} ${(y + k * Math.sin(g)).toFixed(1)}`; }).join("L") + "z";
}
const tulipa = (x: number, y: number) => [
  `M${x - 5} ${y + 45}h10v115h-10z`,
  `M${x - 5} ${y + 150}C${x - 50} ${y + 130} ${x - 55} ${y + 90} ${x - 48} ${y + 65}C${x - 25} ${y + 85} ${x - 5} ${y + 110} ${x - 5} ${y + 150}z`,
  `M${x + 5} ${y + 150}C${x + 50} ${y + 130} ${x + 55} ${y + 90} ${x + 48} ${y + 65}C${x + 25} ${y + 85} ${x + 5} ${y + 110} ${x + 5} ${y + 150}z`,
  `M${x - 38} ${y - 35}C${x - 50} ${y + 30} ${x - 25} ${y + 50} ${x} ${y + 50}C${x + 25} ${y + 50} ${x + 50} ${y + 30} ${x + 38} ${y - 35}L${x + 18} ${y - 8}L${x} ${y - 45}L${x - 18} ${y - 8}z`,
];
const coracaozinho = (x: number, y: number) => `M${x} ${y + 24}C${x - 34} ${y} ${x - 26} ${y - 26} ${x - 12} ${y - 22}C${x - 4} ${y - 20} ${x} ${y - 12} ${x} ${y - 8}C${x} ${y - 12} ${x + 4} ${y - 20} ${x + 12} ${y - 22}C${x + 26} ${y - 26} ${x + 34} ${y} ${x} ${y + 24}z`;
const P = (...ds: string[]): Parte[] => ds.map((d) => ({ d }));
const CEU = ret(0, 0, 400, 400);
const CHAO = "M0 300Q100 270 200 295T400 285V400H0z";

export const DESENHOS: Desenho[] = [
  {
    slug: "arca", nome: "Arca de Noé",
    partes: P(CEU, circ(345, 55, 32), faixa(190, 235, 170, 148), faixa(190, 235, 148, 126), faixa(190, 235, 126, 104), faixa(190, 235, 104, 82), ret(115, 165, 150, 75), "M95 168L190 110L285 168z", ret(172, 190, 36, 50), circ(140, 200, 13), circ(240, 200, 13), "M40 235H340L300 325H80z", "M0 310Q25 290 50 310T100 310T150 310T200 310T250 310T300 310T350 310T400 310V400H0z"),
    linhas: ["M58 262H323M70 288H312", "M20 350Q45 335 70 350T120 350M230 365Q255 350 280 365T330 365"],
  },
  {
    slug: "jonas", nome: "Jonas e o peixe",
    partes: P(CEU, circ(60, 55, 30), "M0 120Q33 100 66 120T133 120T200 120T266 120T333 120T400 120V400H0z", "M262 108H372L350 142H284z", "M314 105V35L362 95H314z", "M300 250C340 190 350 180 385 175C380 210 380 225 365 250C380 275 380 295 385 325C350 320 335 300 300 270z", "M40 250C40 180 110 160 180 165C260 170 310 210 325 258C300 320 230 345 160 340C85 335 40 305 40 250z", "M52 285C120 300 200 300 305 282C275 325 220 343 160 340C105 337 66 318 52 285z", "M170 160C180 125 205 120 225 125C215 140 218 155 222 172z", "M180 265C200 290 235 300 250 288C245 265 225 250 195 248z", circ(80, 165, 9), circ(98, 145, 6), circ(350, 365, 10), circ(375, 345, 6)),
    linhas: ["M42 262Q75 290 112 268", "M120 320Q125 305 120 296M160 330Q165 312 160 300M200 328Q205 310 200 299"], pontos: [circ(105, 222, 9)],
  },
  {
    slug: "ovelha", nome: "A ovelhinha",
    partes: P(CEU, circ(60, 60, 34), fofo(290, 70, 55, 22, 8), CHAO, ret(140, 280, 24, 62), ret(185, 285, 24, 62), ret(230, 285, 24, 62), ret(265, 278, 24, 62), fofo(212, 220, 95, 68, 13), elip(82, 188, 22, 12), elip(168, 188, 22, 12), elip(125, 205, 42, 50), fofo(125, 160, 32, 16, 7), circ(60, 350, 12), circ(340, 340, 12), "M56 362h8v28h-8z", "M336 352h8v28h-8z"),
    linhas: ["M112 232Q125 244 138 232M125 222V234"], pontos: [circ(110, 200, 6), circ(140, 200, 6), elip(125, 220, 8, 5)],
  },
  {
    slug: "leao", nome: "O leão de Daniel",
    partes: P(CEU, "M0 0H400V90Q340 60 290 95T190 85T90 95T0 80z", "M0 340Q200 300 400 340V400H0z", "M140 400C130 320 270 320 260 400z", fofo(200, 210, 120, 118, 15), circ(125, 125, 24), circ(275, 125, 24), circ(200, 215, 88), elip(172, 255, 32, 25), elip(228, 255, 32, 25), "M178 225H222L200 248z"),
    linhas: ["M200 248V258M165 272Q200 300 235 272M160 250H118M162 260L122 270M240 250H282M238 260L278 270"], pontos: [circ(165, 195, 9), circ(235, 195, 9)],
  },
  {
    slug: "borboleta", nome: "Deus criou a borboleta",
    partes: P(CEU, CHAO, "M190 180C150 70 50 60 50 130C50 190 120 210 190 200z", "M210 180C250 70 350 60 350 130C350 190 280 210 210 200z", "M190 205C120 210 85 250 105 285C130 315 180 270 192 225z", "M210 205C280 210 315 250 295 285C270 315 220 270 208 225z", circ(110, 130, 24), circ(290, 130, 24), circ(135, 255, 14), circ(265, 255, 14), elip(200, 205, 14, 62), circ(200, 135, 18), circ(60, 345, 11), circ(45, 330, 13), circ(75, 330, 13), circ(45, 360, 13), circ(75, 360, 13), circ(340, 345, 11), circ(325, 330, 13), circ(355, 330, 13), circ(325, 360, 13), circ(355, 360, 13)),
    linhas: ["M192 120Q180 85 160 80M208 120Q220 85 240 80M188 190H212M187 210H213M189 230H211", "M193 140Q200 147 207 140"], pontos: [circ(194, 131, 3), circ(206, 131, 3), circ(160, 80, 5), circ(240, 80, 5)],
  },
  {
    slug: "pomba", nome: "A pombinha da paz",
    partes: [...P(CEU, circ(330, 70, 36), fofo(80, 330, 60, 24, 8), fofo(300, 345, 70, 26, 9)), { d: "M3.5 4.5c.6 5.2 3.4 8.3 8.5 8.8L8.2 16l4.3 2.2 1.8-3.1h1.2a3.8 3.8 0 0 0 3.8-3.8V8.6l2.2-1.4-2.3-1a2.6 2.6 0 0 0-4.6 1.4v1.5C12.4 6.4 8.6 5.6 3.5 4.5z", t: "translate(10 15) scale(15)" }, ...P("M338 125C350 150 350 170 342 190L334 188C340 170 340 150 330 128z", elip(360, 150, 18, 9), elip(322, 165, 18, 9), elip(362, 180, 18, 9))],
    linhas: ["M95 120Q130 170 185 195M120 125Q150 165 200 180"], pontos: [circ(268, 135, 5)],
  },
  {
    slug: "belem", nome: "A estrela de Belém",
    partes: P(CEU, "M188 95L170 290H230L212 95z", estrela(200, 75, 55), estrela(60, 60, 18), estrela(345, 70, 18), estrela(95, 140, 13), estrela(320, 150, 13), "M0 320Q200 285 400 320V400H0z", "M90 225L200 160L310 225z", ret(105, 225, 16, 105), ret(279, 225, 16, 105), "M140 290H260L245 335H155z", elip(200, 282, 44, 16), circ(170, 270, 17), "M150 345L170 330H180L160 365zM250 345L230 330H220L240 365z"),
    linhas: ["M150 300L165 335M180 292L190 335M220 292L210 335M250 300L235 335", "M164 274Q170 279 176 274"], pontos: [circ(164, 268, 2.5), circ(176, 268, 2.5)],
  },
  {
    slug: "igreja", nome: "A nossa igreja",
    partes: P(CEU, circ(55, 60, 32), fofo(320, 60, 50, 20, 8), CHAO, ret(40, 235, 18, 80), fofo(49, 200, 36, 42, 9), ret(342, 235, 18, 80), fofo(351, 200, 34, 42, 9), ret(105, 200, 190, 130), "M90 205L200 125L310 205z", ret(165, 90, 70, 85), "M155 92L200 45L245 92z", "M194 8h12v12h12v12h-12v20h-12V32h-12V20h12z", circ(200, 128, 16), "M172 330V270A28 28 0 0 1 228 270V330z", "M122 290V250A14 14 0 0 1 150 250V290z", "M250 290V250A14 14 0 0 1 278 250V290z", "M172 330H228L260 400H140z"),
    linhas: ["M200 242V330M136 236V290M122 266H150M264 236V290M250 266H278"], pontos: [circ(192, 295, 3), circ(208, 295, 3)],
  },
  {
    slug: "tulipas", nome: "Jardim das tulipas",
    partes: P(CEU, circ(330, 65, 38), fofo(95, 65, 50, 20, 8), CHAO, ...tulipa(90, 190), ...tulipa(310, 190), ...tulipa(200, 160)),
    linhas: ["M330 15V5M380 65H392M366 29L374 20M294 29L286 20"], pontos: [circ(318, 60, 4), circ(342, 60, 4)],
  },
  {
    slug: "coroa", nome: "A coroa do Rei",
    partes: P(CEU, "M40 330C40 290 80 285 200 285S360 290 360 330S320 385 200 385S40 370 40 330z", "M75 120L110 270H290L325 120L258 190L200 75L142 190z", ret(105, 262, 190, 34), circ(75, 112, 15), circ(200, 65, 17), circ(325, 112, 15), "M200 175L222 205L200 235L178 205z", circ(140, 279, 9), circ(180, 279, 9), circ(220, 279, 9), circ(260, 279, 9), estrela(50, 45, 18), estrela(350, 45, 18)),
    linhas: ["M30 330L15 345M370 330L385 345"],
  },
  {
    slug: "davi", nome: "Davi e Golias",
    partes: P(CEU, circ(45, 50, 28), CHAO, ret(250, 285, 26, 75), ret(290, 285, 26, 75), "M232 222H334L344 300H222z", "M236 140H330L334 228H232z", "M238 146L196 200L214 216L246 184z", "M328 146L362 196L346 210L322 186z", ret(350, 80, 9, 270), "M354 35L370 85H339z", circ(283, 104, 36), "M245 100C243 45 323 45 321 100L300 90H266z", "M283 60C270 40 275 25 283 15C291 25 296 40 283 60z", circ(200, 216, 34), circ(200, 216, 12), ret(74, 325, 15, 35), ret(98, 325, 15, 35), "M70 258H116L126 330H60z", "M112 264L146 232L156 243L120 284z", "M74 264L52 300L64 308L78 290z", circ(93, 232, 27), "M65 232C60 192 126 192 121 232C110 214 78 214 65 232z", circ(160, 160, 10), circ(30, 372, 9), circ(52, 380, 8), circ(150, 378, 9)),
    linhas: ["M150 236Q172 205 162 170", "M84 244Q93 252 102 244", "M268 122Q283 114 298 122", "M264 94L276 100M302 94L290 100", "M62 300H124M232 240H334"], pontos: [circ(84, 232, 3), circ(102, 232, 3), circ(272, 106, 3.5), circ(294, 106, 3.5)],
  },
  {
    slug: "paes", nome: "Pães e peixes",
    partes: P(CEU, circ(340, 55, 32), fofo(80, 65, 55, 22, 8), CHAO, elip(130, 190, 52, 34), elip(270, 190, 52, 34), elip(165, 160, 52, 34), elip(238, 160, 52, 34), elip(200, 190, 54, 36), "M58 225H342L315 350H85z", ret(48, 212, 304, 26), "M105 300L70 272V330z", elip(150, 300, 52, 26), "M295 300L330 272V330z", elip(250, 300, 52, 26)),
    linhas: ["M140 145L150 160M160 140L170 155M215 145L225 160M235 140L245 155", "M180 175L190 192M205 172L215 190", "M70 255H330", "M172 280Q160 300 172 320M228 280Q240 300 228 320"], pontos: [circ(185, 294, 4), circ(215, 294, 4)],
  },
  {
    slug: "armadura", nome: "A armadura de Deus",
    partes: P(CEU, "M150 62Q200 -20 250 62L235 76H165z", "M145 126Q140 58 200 58T255 126V150L232 141V108H168V141L145 150z", "M140 170Q200 192 260 170L266 250Q200 280 134 250z", "M191 190h18v17h17v17h-17v24h-18v-24h-17v-17h17z", "M134 290H266L280 345H120z", ret(130, 268, 140, 22), ret(186, 262, 28, 34), "M18 165Q65 178 112 165Q118 262 65 305Q12 262 18 165z", "M56 186h18v24h22v18h-22v42h-18v-42h-22v-18h22z", "M330 70L346 98V250H314V98z", ret(290, 250, 80, 16), ret(321, 266, 18, 44), circ(330, 322, 12), "M130 360H190V388H116Q112 370 130 366z", "M210 360H270V366Q288 370 284 388H210z"),
    linhas: ["M330 100V240", "M167 292L160 342M200 296V344M233 292L240 342", "M150 360V388M250 360V388"],
  },
  {
    slug: "pascoa", nome: "Jesus está vivo!",
    partes: P(CEU, circ(200, 170, 60), "M0 240Q90 110 190 235T400 210V400H0z", "M82 60h16v22h24v16h-24v70h-16v-70h-24v-16h24z", "M32 98h11v15h16v11h-16v52h-11v-52h-16v-11h16z", "M137 98h11v15h16v11h-16v52h-11v-52h-16v-11h16z", "M175 365C165 235 220 190 285 195C355 200 385 270 380 365z", "M235 365V300A45 45 0 0 1 325 300V365z", circ(160, 325, 44), "M0 350Q200 330 400 350V400H0z", circ(60, 372, 7), circ(48, 362, 8), circ(72, 362, 8), circ(48, 382, 8), circ(72, 382, 8), circ(345, 376, 7), circ(333, 366, 8), circ(357, 366, 8), circ(333, 386, 8), circ(357, 386, 8)),
    linhas: ["M200 95V70M245 110L262 88M155 110L145 95M272 145L295 135", "M145 300Q160 290 175 302M140 335Q155 345 170 338", "M280 345V290M262 318L280 300L298 318"],
  },
  {
    slug: "coracao", nome: "Deus é amor",
    partes: P(CEU, fofo(70, 345, 55, 24, 8), fofo(330, 345, 55, 24, 8), "M200 335C60 250 35 130 115 95C165 75 195 108 200 140C205 108 235 75 285 95C365 130 340 250 200 335z", coracaozinho(50, 60), coracaozinho(350, 60), coracaozinho(200, 45), coracaozinho(38, 250), coracaozinho(362, 250), circ(140, 215, 14), circ(260, 215, 14)),
    linhas: ["M168 215Q200 258 232 215", "M85 160Q90 128 118 122"], pontos: [circ(165, 180, 10), circ(235, 180, 10)],
  },
  { slug: "livre", nome: "Folha em branco", partes: P(CEU) },
];

/** Parte ampliada (a pomba) usa traço fino, para ficar igual ao resto depois de ampliar. */
export const tracoDe = (p: Parte) => 5 / Number(p.t?.match(/scale\((\d+)/)?.[1] ?? 1);

export function svgDe(d: Desenho, cores: Record<number, string> | string[]) {
  const partes = d.partes.map((p, i) => `<path d="${p.d}" ${p.t ? `transform="${p.t}"` : ""} fill="${(cores as string[])[i] ?? "#fff"}" stroke="#111" stroke-width="${tracoDe(p)}"/>`).join("");
  const linhas = (d.linhas ?? []).map((l) => `<path d="${l}" fill="none" stroke="#111" stroke-width="5"/>`).join("");
  const pontos = (d.pontos ?? []).map((l) => `<path d="${l}" fill="#111"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800" stroke-linejoin="round" stroke-linecap="round">${partes}${linhas}${pontos}</svg>`;
}

/** Os mesmos desenhos já pintados, para o quebra-cabeça. */
export const PINTADOS: Record<string, string[]> = {
  jonas: ["#bae6fd", "#fde047", "#38bdf8", "#b45309", "#fff", "#3b82f6", "#3b82f6", "#dbeafe", "#e0f2fe", "#1d4ed8", "#fff", "#fff", "#fff", "#fff"],
  ovelha: ["#bae6fd", "#fde047", "#fff", "#86efac", "#78716c", "#78716c", "#78716c", "#78716c", "#fff", "#d6a77a", "#d6a77a", "#e7c39c", "#fff", "#ef4444", "#ec4899", "#16a34a", "#16a34a"],
  belem: ["#312e81", "#fef08a", "#fde047", "#fde68a", "#fde68a", "#fde68a", "#fde68a", "#a16207", "#92400e", "#b45309", "#b45309", "#d97706", "#e0f2fe", "#e8b98a", "#92400e"],
  leao: ["#a8a29e", "#57534e", "#d6d3d1", "#fbbf24", "#b45309", "#fbbf24", "#fbbf24", "#fcd34d", "#fef3c7", "#fef3c7", "#7c2d12"],
};
