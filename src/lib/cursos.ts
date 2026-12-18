/** Ajudas de exibição dos cursos (títulos de aula, ícones e capas). */

import type { NomeIcone } from "@/components/icones-desenho";

export const ICONE_CURSO: Record<string, NomeIcone> = {
  saude: "calice",
  ingles: "globo",
  frances: "globo",
  idiomas: "globo",
  criatividade: "lapis",
  financas: "estrela",
};

// Capas sem foto: as quatro cores do quadrante, sempre escurecendo para o preto da marca
const CORES = ["from-azul to-zinc-950", "from-roxo to-zinc-950", "from-vermelho to-zinc-950", "from-amarelo-escuro to-zinc-950", "from-zinc-800 to-zinc-950"];

// Cursos da trilha de Empreendedorismo: verdes, como a trilha
const VERDES = new Set(["do-talento-ao-primeiro-cliente", "preco-caixa-e-lucro", "vender-pelo-whatsapp-e-instagram", "mei-sem-medo", "empreender-com-proposito"]);

export function corCurso(slug: string) {
  if (VERDES.has(slug)) return "from-verde to-zinc-950";
  let n = 0;
  for (const ch of slug) n = (n + ch.charCodeAt(0)) % CORES.length;
  return CORES[n];
}

/**
 * Títulos que vêm do YouTube costumam estar em CAIXA ALTA e repetir o nome do curso.
 * Aqui eles ficam mais fáceis de ler, sem mudar o que está salvo.
 */
export function tituloAula(titulo: string) {
  let t = titulo
    .replace(/\s*[|•·-]\s*(inglês para iniciantes|curso completo|aula de francês|curso de finanças[^|•]*|curso de design gráfico[^|•]*|francês básico|aula gratuita iniciante)\b.*$/i, "")
    .replace(/[🟣🥰]+/gu, "")
    .trim();
  const letras = t.replace(/[^A-Za-zÀ-ÿ]/g, "");
  const maiusculas = t.replace(/[^A-ZÀ-Þ]/g, "");
  if (letras.length > 6 && maiusculas.length / letras.length > 0.6) {
    t = t.toLocaleLowerCase("pt-BR");
    t = t.charAt(0).toLocaleUpperCase("pt-BR") + t.slice(1);
    // Siglas e palavras que devem continuar maiúsculas
    t = t.replace(/\b(canva|samu|ieq|fiis?|cdb|lca|lci|coe|selic|avc|dea|rcp)\b/gi, (m) => (m.toLowerCase() === "canva" ? "Canva" : m.toUpperCase()));
    t = t.replace(/\babcfluent\b/gi, "ABC Fluent").replace(/\b(quiz|samu) (\d+)/gi, (m) => m.charAt(0).toUpperCase() + m.slice(1));
    t = t.replace(/\b(nível|aula|parte)\s+(\d+)/gi, (_, a: string, n: string) => `${a.charAt(0).toUpperCase()}${a.slice(1)} ${n}`);
  }
  return t || titulo;
}
