import { Icone, type NomeIcone } from "@/components/icone";

/** Ícones coloridos da Área Kids, com carinha (grade 64×64). Só para o Kids: o resto do site usa <Icone>. */
const K = "#1f2937";
const rosto = (x: number, y: number, d = 5, sono = false) =>
  (sono
    ? `<path d="M${x - d - 2.5} ${y}q2.5 2.5 5 0M${x + d - 2.5} ${y}q2.5 2.5 5 0" fill="none" stroke-width="2"/>`
    : `<g stroke="none"><circle cx="${x - d}" cy="${y}" r="2.3" fill="${K}"/><circle cx="${x + d}" cy="${y}" r="2.3" fill="${K}"/><circle cx="${x - d + 0.8}" cy="${y - 0.8}" r=".8" fill="#fff"/><circle cx="${x + d + 0.8}" cy="${y - 0.8}" r=".8" fill="#fff"/></g>`) +
  `<path d="M${x - 2.8} ${y + 2.6}q2.8 3.8 5.6 0" fill="none" stroke-width="2"/><g stroke="none" fill="#fb7185" opacity=".7"><circle cx="${x - d - 3}" cy="${y + 3.6}" r="1.8"/><circle cx="${x + d + 3}" cy="${y + 3.6}" r="1.8"/></g>`;

/** Desenhos só de enfeite, que também servem de rosto da criança. */
type Enfeite = "donut" | "sorvete" | "cupcake" | "melancia" | "balao" | "foguete" | "nuvem" | "dinossauro";
export type NomeKids = NomeIcone | Enfeite;
type Nome = NomeKids | "formiga";
const DESENHOS: Partial<Record<Nome, string>> = {
  formiga: `<path d="M24 16Q20 4 10 6M40 16Q44 4 54 6" fill="none"/><circle cx="10" cy="6" r="3.5" fill="#facc15"/><circle cx="54" cy="6" r="3.5" fill="#facc15"/><path d="M20 46L8 52M44 46L56 52M26 56L22 62M38 56L42 62" stroke-width="4.500"/><ellipse cx="32" cy="48" rx="13" ry="11" fill="#22c55e"/><circle cx="32" cy="26" r="17" fill="#f97316"/>${rosto(32, 25, 6)}`,
  donut: `<circle cx="32" cy="32" r="27" fill="#f5b971"/><path d="M32 8C47 8 56 19 55 32C54 39 50 37 48 43C46 49 41 47 37 52C33 57 29 51 24 51C18 51 18 45 13 42C8 38 9 34 9 30C10 17 19 8 32 8z" fill="#f9a8d4"/><circle cx="32" cy="29" r="7.5" fill="#fff"/><g fill="none" stroke-width="3.6"><path d="M18 20l3 3" stroke="#38bdf8"/><path d="M31 13.500h4" stroke="#facc15"/><path d="M46 20l-2.500 3.500" stroke="#22c55e"/><path d="M49 33v3" stroke="#8b5cf6"/><path d="M15 31l3 2" stroke="#ef4444"/></g>${rosto(32, 42, 6)}`,
  sorvete: `<path d="M17 34L32 62L47 34z" fill="#f5b971"/><path d="M23 44l12 10M41 44L29 54" stroke-width="2"/><path d="M12 32C8 30 9 24 13 23C13 11 21 3 32 3S51 11 51 23C55 24 56 30 52 32C49 39 43 37 41 34C39 41 32 41 30 35C27 40 21 39 20 34C18 36 14 36 12 32z" fill="#f9a8d4"/><path d="M24 11l3 2M38 9l3-1M43 17l1 3" stroke="#facc15" stroke-width="3.400"/>${rosto(32, 22, 6)}`,
  cupcake: `<path d="M14 36H50L45 60H19z" fill="#38bdf8"/><path d="M25 40l2 16M39 40l-2 16" stroke-width="2"/><path d="M12 38C5 36 6 26 14 26C14 17 20 14 24 15C26 9 38 9 40 15C45 14 50 18 50 26C58 26 59 36 52 38z" fill="#fde68a"/><circle cx="32" cy="8" r="5" fill="#ef4444"/>${rosto(32, 26, 6)}`,
  melancia: `<path d="M4 22H60C60 42 48 56 32 56S4 42 4 22z" fill="#22c55e"/><path d="M10 22H54C53 38 45 49 32 49S11 38 10 22z" fill="#fb7185"/><path d="M19 28v2M45 28v2M25 41v1.500M39 41v1.500" stroke-width="3.400"/>${rosto(32, 32, 5)}`,
  balao: `<path d="M32 46C27 51 37 55 31 62" fill="none"/><path d="M28 47h8l-4-6z" fill="#ef4444"/><ellipse cx="32" cy="24" rx="18" ry="20" fill="#ef4444"/><path d="M21 15q2-5 6-6" stroke="#fff" fill="none" stroke-width="3.400"/>${rosto(32, 25, 6)}`,
  foguete: `<path d="M25 50Q32 68 39 50z" fill="#fb923c"/><path d="M20 32L8 46V53L22 47zM44 32L56 46V53L42 47z" fill="#ef4444"/><path d="M32 2C43 11 47 24 44 50H20C17 24 21 11 32 2z" fill="#fff"/><path d="M32 2C37 6 40 11 42.500 17H21.500C24 11 27 6 32 2z" fill="#ef4444"/><circle cx="32" cy="31" r="10" fill="#bae6fd"/>${rosto(32, 30, 4.5)}`,
  nuvem: `<path d="M16 50C4 50 2 35 13 32C12 20 27 15 33 23C42 16 53 23 51 33C63 35 61 50 49 50z" fill="#fff"/>${rosto(32, 36, 6)}`,
  dinossauro: `<path d="M17 20L11 14L20 12L21 5L29 8L34 2L39 8" fill="#facc15"/><path d="M14 44L3 50Q10 60 20 56" fill="#4ade80"/><path d="M30 6C46 4 59 11 58 22C57 31 49 32 44 32C49 40 48 50 45 58H37V52H28V58H19C10 46 10 10 30 6z" fill="#4ade80"/><ellipse cx="33" cy="44" rx="7" ry="8" fill="#bbf7d0" stroke="none"/><path d="M45 37l5 2" />${rosto(38, 18, 6)}`,
  musica: `<path d="M21 47V16M51 41V10" stroke-width="5.5"/><path d="M19 13L53 6V16L19 23z" fill="#facc15"/><ellipse cx="14" cy="48" rx="12" ry="10" fill="#f472b6"/><ellipse cx="44" cy="43" rx="12" ry="10" fill="#38bdf8"/>${rosto(14, 47, 4)}${rosto(44, 42, 4)}`,
  tela: `<path d="M22 4l10 11L42 4" fill="none"/><circle cx="22" cy="4" r="2.5" fill="#facc15"/><circle cx="42" cy="4" r="2.5" fill="#facc15"/><path d="M18 52l-4 8M46 52l4 8" stroke-width="4"/><rect x="5" y="14" width="54" height="41" rx="10" fill="#fb923c"/><rect x="11" y="20" width="42" height="29" rx="6" fill="#a5f3fc"/>${rosto(32, 32, 8)}`,
  controle: `<path d="M20 16H44C56 16 62 32 60 45C59 54 50 55 46 48L42 42H22L18 48C14 55 5 54 4 45C2 32 8 16 20 16z" fill="#a78bfa"/><path d="M15 23h5v5h5v5h-5v5h-5v-5h-5v-5h5z" fill="#fff"/><circle cx="46" cy="26" r="3.6" fill="#f43f5e"/><circle cx="52" cy="32" r="3.6" fill="#facc15"/><circle cx="45" cy="35" r="3.6" fill="#22c55e"/>${rosto(33, 30, 3.5)}`,
  lapis: `<path d="M5 57q8-9 15-2t16-1" fill="none" stroke="#f43f5e" stroke-width="5"/><g transform="rotate(38 34 30)"><path d="M24 12V8a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v4z" fill="#fb7185"/><rect x="24" y="12" width="20" height="32" fill="#facc15"/><path d="M24 44H44L34 58z" fill="#fde0c5"/><path d="M30.8 53.5h6.4L34 58z" fill="${K}"/>${rosto(34, 25, 4.5)}</g>`,
  biblia: `<path d="M12 50V12a6 6 0 0 1 6-6h34v50H18a6 6 0 0 1-6-6z" fill="#ef4444"/><path d="M52 46H18a5 5 0 0 0 0 10h34z" fill="#fff7ed"/><path d="M30 11h6v5h5v6h-5v7h-6v-7h-5v-6h5z" fill="#facc15"/>${rosto(33, 35, 6)}`,
  danca: `<path d="M22 30L9 16M42 30L55 16M26 50L20 60M38 50L46 58" stroke-width="5.5"/><path d="M23 29H41L48 51H16z" fill="#ec4899"/><circle cx="32" cy="18" r="13" fill="#fcd9b6"/><path d="M19 17C18 3 46 3 45 17C38 14 34 11 32 8C29 13 24 15 19 17z" fill="#92400e"/>${rosto(32, 19, 5)}<g fill="#facc15"><circle cx="7" cy="12" r="3"/><circle cx="57" cy="12" r="3"/></g>`,
  letras: `<rect x="4" y="32" width="27" height="27" rx="5" fill="#38bdf8"/><rect x="33" y="32" width="27" height="27" rx="5" fill="#22c55e"/><rect x="18" y="4" width="28" height="28" rx="5" fill="#f43f5e"/><path d="M11 53l6.5-15L24 53M13.5 48h8" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M41 38v15M41 39h6a3.6 3.6 0 0 1 0 7.200h-6 7a3.600 3.600 0 0 1 0 7.200h-7" fill="none" stroke="#fff" stroke-width="3.4"/>${rosto(32, 16, 5.5)}`,
  lua: `<path d="M40 6C20 4 6 18 8 36C10 52 26 62 42 56C50 53 55 47 57 41C45 45 32 39 31 26C30 17 34 10 40 6z" fill="#fde047"/>${rosto(20, 36, 5, true)}<path d="M50 8l2.500 5.500 5.500 1-4 4 1 6-5-3-5 3 1-6-4-4 5.500-1z" fill="#fff"/><path d="M45 30h7l-7 7h7" fill="none" stroke="#c4b5fd" stroke-width="3"/>`,
  estrela: `<path d="M32 4L40.500 21.500L60 24L45.500 37.500L49.500 57L32 47.500L14.500 57L18.500 37.500L4 24L23.500 21.500z" fill="#fde047" stroke-width="3.400"/>${rosto(32, 30, 6)}`,
  coracao: `<path d="M32 57C6 40 2 24 8 14C15 3 28 7 32 17C36 7 49 3 56 14C62 24 58 40 32 57z" fill="#f43f5e"/><path d="M13 19q3-6 8-6" fill="none" stroke="#fff" stroke-width="3.500"/>${rosto(32, 30, 7)}`,
  pomba: `<path d="M14 40L3 34L5 48z" fill="#e0f2fe"/><path d="M10 42C12 56 40 60 48 38L52 24A10 10 0 1 0 34 24C33 34 20 36 10 42z" fill="#fff"/><path d="M22 42C18 24 26 14 34 12C36 28 38 40 22 42z" fill="#bae6fd"/><path d="M52 20L61 24L52 27z" fill="#fb923c"/><circle cx="45" cy="20" r="2.300" fill="${K}" stroke="none"/><circle cx="43" cy="26" r="2" fill="#fb7185" stroke="none" opacity=".7"/><path d="M57 26q4 7-1 13" fill="none" stroke="#16a34a"/><ellipse cx="60" cy="33" rx="3.500" ry="2" fill="#4ade80" stroke-width="1.500"/><ellipse cx="53" cy="36" rx="3.500" ry="2" fill="#4ade80" stroke-width="1.500"/>`,
  arcoIris: `<path d="M5 46A27 27 0 0 1 59 46H41A9 9 0 0 0 23 46z" fill="#ef4444"/><g fill="none" stroke-width="4.600"><path d="M12.500 46A19.500 19.500 0 0 1 51.500 46" stroke="#facc15"/><path d="M17 46A15 15 0 0 1 47 46" stroke="#22c55e"/><path d="M21 46A11 11 0 0 1 43 46" stroke="#38bdf8"/></g><path d="M8 56a7 7 0 0 1 1-14 8 8 0 0 1 14 1 6.500 6.500 0 0 1 0 13z" fill="#fff"/><path d="M42 56a6.500 6.500 0 0 1 0-13 8 8 0 0 1 14-1 7 7 0 0 1 1 14z" fill="#fff"/>${rosto(15, 48, 3.4)}${rosto(49, 48, 3.4)}`,
  ovelha: `<path d="M22 48v11M42 48v11" stroke-width="6"/><path d="M14 46a9 9 0 0 1-5-15 9 9 0 0 1 8-15 10 10 0 0 1 15-8 10 10 0 0 1 15 8 9 9 0 0 1 8 15 9 9 0 0 1-5 15 9 9 0 0 1-11 6 9 9 0 0 1-14 0 9 9 0 0 1-11-6z" fill="#fff"/><ellipse cx="14" cy="28" rx="7" ry="4" fill="#fbcfe8" transform="rotate(-18 14 28)"/><ellipse cx="50" cy="28" rx="7" ry="4" fill="#fbcfe8" transform="rotate(18 50 28)"/><path d="M19 28C19 14 45 14 45 28C45 42 39 46 32 46S19 42 19 28z" fill="#fcd9b6"/><path d="M21 20a5 5 0 0 1 7-5 6 6 0 0 1 9 0 5 5 0 0 1 7 5q-12 5-23 0z" fill="#fff"/>${rosto(32, 30, 6)}`,
  peixe: `<path d="M44 32L61 18V46z" fill="#f43f5e"/><path d="M22 16Q32 4 42 17z" fill="#f43f5e"/><path d="M4 33C10 12 38 10 49 32C38 54 10 54 4 33z" fill="#fb923c"/><path d="M30 16q6 16 0 33M39 21q4 11 0 22" fill="none" stroke="#fff" stroke-width="4"/>${rosto(17, 30, 5)}<circle cx="6" cy="14" r="3" fill="#bae6fd"/><circle cx="13" cy="7" r="2" fill="#bae6fd"/>`,
  arca: `<path d="M17 34V22H47V34z" fill="#fde68a"/><path d="M12 23L32 8L52 23z" fill="#ef4444"/><rect x="27" y="25" width="10" height="9" fill="#92400e"/><path d="M4 33H60C58 48 50 54 42 54H22C14 54 6 48 4 33z" fill="#d97706"/>${rosto(32, 42, 7)}<path d="M3 56q5-5 10 0t10 0 10 0 10 0 10 0 8-1" fill="none" stroke="#0ea5e9" stroke-width="5"/>`,
  harpa: `<path d="M14 58C6 40 8 18 18 8C28 14 40 18 54 12C56 30 46 48 26 58z" fill="#fbbf24"/><path d="M20 49C16 36 17 24 21 18C29 23 38 24 46 21C45 32 37 42 20 49z" fill="#fff7ed"/><path d="M25 22v24M31 23.500v19M37 24v13" stroke-width="2"/><circle cx="18" cy="9" r="5" fill="#ef4444"/>`,
  sorriso: `<g stroke="#f59e0b" stroke-width="5"><path d="M32 3v6M32 55v6M3 32h6M55 32h6M11.500 11.500l4 4M48.500 48.500l4 4M11.500 52.500l4-4M48.500 15.500l4-4"/></g><circle cx="32" cy="32" r="19" fill="#fde047"/><circle cx="25" cy="28" r="2.600" fill="${K}" stroke="none"/><circle cx="39" cy="28" r="2.600" fill="${K}" stroke="none"/><path d="M22 35q10 15 20 0z" fill="#be123c"/><path d="M28 41.500q4-3 8 0" fill="none" stroke="#fb7185"/>`,
  festa: `<path d="M22 38Q26 48 32 60M44 34Q38 48 32 60" fill="none"/><ellipse cx="44" cy="20" rx="13" ry="16" fill="#38bdf8"/><ellipse cx="20" cy="22" rx="14" ry="17" fill="#f43f5e"/>${rosto(20, 22, 5)}${rosto(46, 19, 4)}<g stroke="none"><circle cx="8" cy="50" r="3" fill="#facc15"/><circle cx="54" cy="48" r="3" fill="#22c55e"/><circle cx="46" cy="57" r="2.500" fill="#a78bfa"/><circle cx="16" cy="58" r="2.500" fill="#38bdf8"/></g>`,
  tulipa: `<path d="M32 36V61" stroke="#15803d" stroke-width="5"/><path d="M32 60C16 60 11 50 12 42C24 43 31 50 32 60zM32 60C48 60 53 50 52 42C40 43 33 50 32 60z" fill="#22c55e"/><path d="M14 8L24 17L32 4L40 17L50 8C55 28 48 42 32 42S9 28 14 8z" fill="#f43f5e"/>${rosto(32, 27, 6)}`,
  lupa: `<path d="M41 41L57 57" stroke-width="10"/><path d="M42.500 42.500L56 56" stroke="#f43f5e" stroke-width="5"/><circle cx="26" cy="26" r="21" fill="#facc15"/><circle cx="26" cy="26" r="15" fill="#e0f2fe"/>${rosto(26, 25, 5.5)}`,
  casa: `<path d="M44 14V6h8v15" fill="#fb923c"/><path d="M11 29V58H53V29L32 11z" fill="#fde68a"/><path d="M4 32L32 6L60 32" fill="none" stroke-width="9"/><path d="M5.500 31L32 7L58.500 31" fill="none" stroke="#ef4444" stroke-width="4.500"/>${rosto(32, 33, 7)}<path d="M26 58V48a6 6 0 0 1 12 0V58z" fill="#92400e"/>`,
  quebraCabeca: `<path d="M8 18H23A8 8 0 1 1 37 18H50V31A8 8 0 1 1 50 45V58H8z" fill="#22c55e"/>${rosto(29, 37, 7)}`,
  camiseta: `<path d="M22 7L5 16L11 30L17 27V58H47V27L53 30L59 16L42 7A10 10 0 0 1 22 7z" fill="#38bdf8"/><path d="M17 48H47" stroke="#facc15" stroke-width="5"/>${rosto(32, 32, 6)}`,
  documento: `<path d="M12 5H40L53 18V59H12z" fill="#fff"/><path d="M40 5V18H53z" fill="#bae6fd"/><path d="M19 46h26M19 52h17" stroke="#94a3b8"/>${rosto(32, 31, 7)}`,
  capelo: `<path d="M16 28V42Q32 54 48 42V28z" fill="#a78bfa"/><path d="M2 24L32 10L62 24L32 38z" fill="#7c3aed"/><path d="M54 27V44" /><circle cx="54" cy="47" r="4" fill="#facc15"/><g transform="translate(0 5)">${rosto(32, 33, 5)}</g>`,
};

/** Listas de vídeo com desenho próprio (as outras usam o escolhido no painel). */
const POR_LISTA: Record<string, Nome> = { "kids-desenhos": "arca", "kids-smilinguido": "formiga", "kids-historinhas": "biblia" };

export function IconeKids({ nome, lista, className = "h-12 w-12" }: { nome: NomeKids; lista?: string; className?: string }) {
  const desenho = DESENHOS[POR_LISTA[lista ?? ""] ?? nome];
  if (!desenho) return <Icone nome={nome as NomeIcone} className={className} />;
  return (
    <svg
      viewBox="0 0 64 64"
      stroke={K}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 overflow-visible ${className}`}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: `<g class="kids-contorno">${desenho}</g>${desenho}` }}
    />
  );
}
