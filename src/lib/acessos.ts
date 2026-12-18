import type { NomeIcone } from "@/components/icone";

/** Resumo que o banco devolve em painel_acessos(). Sem nomes e sem códigos de aparelho. */
export type ResumoAcessos = {
  acessos: number;
  visitantes: number;
  visitas: number;
  paginas_com_visita: number;
  antes: { acessos: number; visitantes: number; visitas: number };
  primeiro: string | null;
  agora: number;
  por_dia: { d: string; n: number; v: number }[];
  /** s = dia da semana (0 = domingo), h = hora */
  horas: { s: number; h: number; n: number }[];
  secoes: { id: string; n: number; v: number }[];
  aparelhos: { id: string; n: number; v: number }[];
  origens: { id: string; n: number }[];
  paginas: { caminho: string; titulo: string | null; n: number; v: number }[];
};

/** Partes do site (os mesmos nomes de secao_do_site() no banco). */
export const SECOES: Record<string, { nome: string; icone: NomeIcone }> = {
  inicio: { nome: "Página inicial", icone: "casa" },
  mensagens: { nome: "Mensagens", icone: "tela" },
  louvores: { nome: "Louvores", icone: "musica" },
  biblia: { nome: "Bíblia", icone: "biblia" },
  devocional: { nome: "Devocional e planos", icone: "chama" },
  trilhas: { nome: "Trilhas", icone: "capelo" },
  jogos: { nome: "Jogos e quiz", icone: "controle" },
  estudar: { nome: "Estudar e downloads", icone: "livro" },
  kids: { nome: "Kids", icone: "crianca" },
  agenda: { nome: "Agenda", icone: "calendario" },
  fotos: { nome: "Fotos e vídeos", icone: "camera" },
  blog: { nome: "Blog e avisos", icone: "editar" },
  grupos: { nome: "Grupos e ministérios", icone: "pessoas" },
  empresarios: { nome: "Guia de empresários", icone: "caixa" },
  contribua: { nome: "Contribua", icone: "presente" },
  oracoes: { nome: "Orações e testemunhos", icone: "maos" },
  igreja: { nome: "Igreja e contato", icone: "igreja" },
  conta: { nome: "Entrar e perfil", icone: "usuario" },
  outros: { nome: "Outras páginas", icone: "lista" },
};
export const nomeSecao = (id: string) => SECOES[id]?.nome ?? "Outras páginas";

export const APARELHOS: Record<string, { nome: string; icone: NomeIcone }> = {
  celular: { nome: "Celular", icone: "celular" },
  computador: { nome: "Computador", icone: "tela" },
  tablet: { nome: "Tablet", icone: "imagem" },
  outro: { nome: "Outro", icone: "lista" },
};

const ORIGENS: [RegExp, string][] = [
  [/^direto$/, "Direto (link, WhatsApp ou endereço)"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "WhatsApp"],
  [/(^|\.)google\.[a-z.]+$/, "Google"],
  [/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com)$/, "Outros buscadores"],
];

/** Junta l.instagram.com, www.instagram.com etc. num nome só. */
export function juntarOrigens(lista: { id: string; n: number }[]) {
  const soma = new Map<string, number>();
  for (const o of lista) {
    const nome = ORIGENS.find(([r]) => r.test(o.id))?.[1] ?? o.id.replace(/^www\./, "");
    soma.set(nome, (soma.get(nome) ?? 0) + o.n);
  }
  return [...soma].map(([nome, n]) => ({ nome, n })).sort((a, b) => b.n - a.n).slice(0, 6);
}

export const PERIODOS: [string, string, number][] = [
  ["1", "Hoje", 1],
  ["7", "7 dias", 7],
  ["30", "30 dias", 30],
  ["90", "90 dias", 90],
];
export const SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
