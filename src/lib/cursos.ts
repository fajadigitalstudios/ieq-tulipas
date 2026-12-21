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
const VERDES: Record<string, NomeIcone> = {
  "do-talento-ao-primeiro-cliente": "maos",
  "da-ideia-ao-negocio": "lampada",
  "plano-de-negocio-passo-a-passo": "lista",
  "atitudes-de-quem-empreende": "chama",
  "preco-caixa-e-lucro": "caixa",
  "financas-do-mei": "folha",
  "como-dar-o-preco-certo": "marcador",
  "caixa-da-pequena-empresa": "chave",
  "vender-pelo-whatsapp-e-instagram": "whatsapp",
  "vendedor-iniciante": "balao",
  "instagram-para-o-seu-negocio": "instagram",
  "atendimento-ao-cliente": "sorriso",
  "mei-sem-medo": "documento",
  "manual-do-mei": "livro",
  "mei-na-pratica": "tela",
  "nota-fiscal-do-mei": "editar",
  "empreender-com-proposito": "coracao",
  "negocios-com-proposito": "bussola",
  "lideranca-e-gestao": "coroa",
  "mulheres-que-empreendem": "tulipa",
  "comecar-com-marmitex": "caixa",
  "papelaria-personalizada": "presente",
  "preco-na-confeitaria": "estrela",
  "fluxo-de-caixa": "relogio",
  "financas-com-o-sebrae": "marcador",
  "gestao-do-salao": "chave",
  "vender-artesanato": "maos",
  "tecnicas-de-vendas": "medalha",
  "google-para-o-seu-negocio": "pino",
  "whatsapp-business": "whatsapp",
  "vender-na-shopee": "celular",
  "marketing-com-o-sebrae": "imagem",
  "vender-para-o-governo": "documento",
  "gestao-de-pessoas": "pessoas",
};

// Ícone e cor da capa dos cursos em vídeo do Espaço Cidadania
const CAPAS: Record<string, [NomeIcone, string]> = {
  "curriculo-entrevista": ["documento", "from-roxo to-zinc-950"],
  "linkedin-para-conseguir-trabalho": ["pessoas", "from-vermelho to-zinc-950"],
  "auxiliar-administrativo": ["calendario", "from-amarelo-escuro to-zinc-950"],
  "informatica-basica": ["tela", "from-roxo to-zinc-950"],
  "excel-do-zero": ["lista", "from-verde to-zinc-950"],
  "eletrica-residencial": ["lampada", "from-amarelo-escuro to-zinc-950"],
  "direito-do-consumidor": ["caixa", "from-vermelho to-zinc-950"],
  "meu-inss-pelo-celular": ["celular", "from-verde to-zinc-950"],
  "libras-para-iniciantes": ["maos", "from-vermelho to-zinc-950"],
  "celular-sem-medo": ["celular", "from-amarelo-escuro to-zinc-950"],
  "comida-de-verdade": ["folha", "from-verde to-zinc-950"],
  "primeiros-socorros-infantil": ["crianca", "from-vermelho to-zinc-950"],
  "espanhol-para-iniciantes": ["balao", "from-amarelo-escuro to-zinc-950"],
  "eu-e-meu-dinheiro": ["casa", "from-verde to-zinc-950"],
  "dinheiro-para-criancas": ["presente", "from-vermelho to-zinc-950"],
  "seguranca-contra-golpes": ["cadeado", "from-vermelho to-zinc-950"],
  "canva-para-iniciantes": ["lapis", "from-roxo to-zinc-950"],
  "direitos-dos-autistas": ["documento", "from-verde to-zinc-950"],
  "autismo-para-todos": ["coracao", "from-roxo to-zinc-950"],
  "lei-maria-da-penha": ["tulipa", "from-roxo to-zinc-950"],
  "constituicao-em-desenho": ["livro", "from-verde to-zinc-950"],
  "direitos-da-pessoa-idosa": ["relogio", "from-amarelo-escuro to-zinc-950"],
  "bpc-loas-passo-a-passo": ["maos", "from-verde to-zinc-950"],
  "direitos-de-familia": ["casa", "from-vermelho to-zinc-950"],
  "direitos-no-trabalho": ["caixa", "from-amarelo-escuro to-zinc-950"],
  "encceja-terminar-os-estudos": ["capelo", "from-roxo to-zinc-950"],
  "educacao-ambiental": ["folha", "from-verde to-zinc-950"],
  "primeira-habilitacao": ["bussola", "from-vermelho to-zinc-950"],
  "cuidador-de-idosos": ["maos", "from-roxo to-zinc-950"],
  "reparos-em-casa": ["engrenagem", "from-amarelo-escuro to-zinc-950"],
  "cozinha-do-zero": ["chama", "from-vermelho to-zinc-950"],
  "oratoria-falar-em-publico": ["balao", "from-roxo to-zinc-950"],
  "costura-para-iniciantes": ["camiseta", "from-vermelho to-zinc-950"],
  "conserto-de-roupas": ["editar", "from-verde to-zinc-950"],
  "manicure-e-pedicure": ["brilho", "from-vermelho to-zinc-950"],
  "barbeiro-do-zero": ["usuario", "from-amarelo-escuro to-zinc-950"],
  "primeiros-passos-na-fe": ["ola", "from-vermelho to-zinc-950"],
  "preparo-para-o-batismo": ["pomba", "from-vermelho to-zinc-950"],
  "como-ler-a-biblia": ["biblia", "from-vermelho to-zinc-950"],
  "antigo-testamento-livro-por-livro": ["livro", "from-vermelho to-zinc-950"],
  "novo-testamento-livro-por-livro": ["cruz", "from-vermelho to-zinc-950"],
  "sermao-do-monte": ["coroa", "from-vermelho to-zinc-950"],
  "biblia-pela-escola-quadrangular": ["capelo", "from-vermelho to-zinc-950"],
  "historia-da-igreja-crista": ["igreja", "from-vermelho to-zinc-950"],
  "casamento-em-efesios": ["coracao", "from-vermelho to-zinc-950"],
  "familia-mais-unida": ["casa", "from-vermelho to-zinc-950"],
  "criar-filhos-na-fe": ["crianca", "from-vermelho to-zinc-950"],
  "trilha-de-discipulado-curso-discipulado": ["pessoas", "from-vermelho to-zinc-950"],
  "trilha-de-ensino-jornada-pedagogica": ["crianca", "from-amarelo-escuro to-zinc-950"],
  "trilha-ministerial-programacao-e-roteiro-de-cultos": ["lista", "from-roxo to-zinc-950"],
  "trilha-de-acessibilidade-libras-basica-para-igrejas-qplay": ["maos", "from-verde to-zinc-950"],
  "trilha-ministerial-lideranca-forte": ["capelo", "from-vermelho to-zinc-950"],
};

const ROTULO: Record<string, string> = { saude: "Saúde", ingles: "Línguas", frances: "Línguas", idiomas: "Línguas", trabalho: "Capacitação profissional", informatica: "Informática", inclusao_digital: "Inclusão digital", cidadania: "Cidadania", vida_pratica: "Vida prática", financas: "Educação financeira", criatividade: "Criatividade" };

export const iconeCapa = (slug: string, categoria?: string | null): NomeIcone => VERDES[slug] ?? CAPAS[slug]?.[0] ?? ICONE_CURSO[categoria ?? ""] ?? "capelo";
export const rotuloCapa = (slug: string, categoria?: string | null) => (VERDES[slug] ? "Empreendedorismo" : (ROTULO[categoria ?? ""] ?? "Formação"));

export function corCurso(slug: string) {
  if (VERDES[slug]) return "from-verde to-zinc-950";
  if (CAPAS[slug]) return CAPAS[slug][1];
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
