import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { MarcarPainel } from "@/components/painel/mais-aberto";
import { PainelNav } from "@/components/painel-nav";

/** Painel da equipe: super admin, secretaria, líderes de grupo (e papéis antigos). Cada um vê só o que pode mexer. */
export default async function LayoutPainel({ children }: LayoutProps<"/painel">) {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/painel");
  if (!usuario.eEquipe) redirect("/perfil");

  const u = usuario;
  type Item = [string, string, string];
  const se = (cond: unknown, ...lista: Item[]): Item[] => (cond ? lista : []);
  // Só o que se usa todo dia: o painel inteiro está listado no Início.
  const itens: Item[] = [
    ["/painel", "casa", "Início"],
    ...se(u.eAdmin, ["/painel/acessos", "ondas", "Dashboard"]),
    ...se(!u.eAdmin && u.gruposEscala.length, ["/painel/escalas", "check", "Escala"]),
    ...se(u.eSecretaria || u.eEditor, ["/painel/calendario", "calendario", "Calendário"]),
    ...se(!u.eEditor && !u.eSecretaria && u.eLider, ["/painel/conteudo/eventos", "calendario", "Agenda"]),
    ...se(u.eEditor || u.eLider || u.eColaborador, ["/painel/grupos", "pessoas", u.eEditor ? "Grupos" : [...u.gruposLiderados, ...u.gruposColaborados].length > 1 ? "Meus grupos" : "Meu grupo"]),
    ...se(u.eBlog, ["/painel/blog", "editar", "Blog"]),
    ...se(u.eEditor, ["/painel/conteudo", "lista", "Site"]),
    ...se(!u.eEditor && (u.eProfessor || u.areasEnsino.length), ["/painel/professores", "lapis", "Professores"]),
    ...se(!u.eEditor && u.eProfessor, ["/painel/conteudo/cursos", "capelo", "Trilhas"]),
    ...se(!u.eEditor && u.eSecretaria, ["/painel/conteudo/galerias", "camera", "Fotos e vídeos"]),
    ...se(u.eAdmin || u.papeis.includes("moderador"), ["/painel/moderacao", "check", "Aprovar pedidos"]),
    ...se(u.eEditor || u.eLider, ["/painel/interessados", "ola", "Interessados"]),
    ...se(u.eSecretaria, ["/painel/visitantes", "coracao", "Visitantes"]),
    ["/painel/material", "documento", "Material de apoio"],
    ...se(u.eEditor, ["/painel/qr", "celular", "QR Code"], ["/painel/configuracoes", "igreja", "Dados da igreja"]),
    ...se(u.eAdmin, ["/painel/pessoas", "usuario", "Pessoas e acessos"], ["/painel/historico", "relogio", "Histórico"]),
  ];
  return (
    <>
      <MarcarPainel pessoa={u.id} />
      <PainelNav itens={itens.slice(0, u.eAdmin ? 6 : 5)} />
      {children}
    </>
  );
}
