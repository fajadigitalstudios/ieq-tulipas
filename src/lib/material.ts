/** Quem pode ver cada material de apoio. */
export const PUBLICOS_MATERIAL: [id: string, nome: string][] = [
  ["todos", "Downloads: qualquer visitante"],
  ["membros", "Downloads: membros com conta"],
  ["equipe", "Toda a equipe"],
  ["secretaria", "Secretaria"],
  ["professor", "Professores"],
  ["lider", "Líderes de grupo"],
  ["colaborador", "Colaboradores de grupo"],
  ["midia", "Mídia"],
  ["recepcao", "Recepção"],
  ["sonoplastia", "Sonoplastia"],
  ["admin", "Só super admin"],
];
export const nomePublico = (id: string) => PUBLICOS_MATERIAL.find(([p]) => p === id)?.[1] ?? id;
