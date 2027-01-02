import { cache } from "react";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type Papel = Database["public"]["Enums"]["papel"];

/** Pessoa logada (ou null) com perfil e papéis. O cache vale só dentro da mesma página: topo e conteúdo perguntam uma vez só. */
export const usuarioAtual = cache(async () => {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;

  const [{ data: perfil }, { data: papeis }, { data: liderancas }, { data: ensino }] = await Promise.all([
    supabase.from("perfis").select("id, nome, apelido, avatar_url, idioma").eq("id", id).maybeSingle(),
    supabase.from("papeis_usuarios").select("papel").eq("user_id", id),
    supabase.from("grupo_membros").select("grupo_id, funcao, grupos(slug)").eq("user_id", id).eq("status", "ativo"),
    supabase.from("professores_area").select("areas_ensino(id, grupo_id, curso_id)").eq("user_id", id),
  ]);

  const lista = (papeis ?? []).map((p) => p.papel);
  const eAdmin = lista.includes("admin");
  /** Grupos que a pessoa lidera (líder edita só estes). */
  const gruposLiderados = (liderancas ?? []).filter((l) => l.funcao === "lider").map((l) => l.grupo_id);
  /** Grupos em que a pessoa colabora: envia conteúdo que o líder aprova. */
  const gruposColaborados = (liderancas ?? []).filter((l) => l.funcao === "colaborador").map((l) => l.grupo_id);
  /** Áreas em que a pessoa é professora: atividades internas e cursos só delas. */
  const areasEnsino = (ensino ?? []).flatMap((e) => (e.areas_ensino ? [e.areas_ensino] : []));
  /** Grupos em que a pessoa monta a escala: líder e vice-líder. */
  const gruposEscala = (liderancas ?? []).filter((l) => l.funcao === "lider" || l.funcao === "vice_lider").map((l) => l.grupo_id);
  /** Integrante confirmado de um destes ministérios (as mesmas regras de `sou_da_area` no banco). */
  const daArea = (...slugs: string[]) => eAdmin || (liderancas ?? []).some((l) => slugs.includes(l.grupos?.slug ?? ""));
  const eTelao = daArea("midia", "recepcao", "sonoplastia");
  /** Tem acesso por papel ou liderança, não só por servir no culto. */
  const eLideranca = lista.length > 0 || gruposEscala.length > 0 || gruposColaborados.length > 0 || areasEnsino.length > 0;
  return {
    id,
    email: (data?.claims?.email as string | undefined) ?? null,
    perfil,
    papeis: lista,
    gruposLiderados,
    gruposColaborados,
    gruposEscala,
    areasEnsino,
    /** Todos os grupos em que a pessoa está confirmada. */
    grupos: (liderancas ?? []).map((l) => l.grupo_id),
    /** Tem acesso ao painel (qualquer papel, liderança de grupo ou área do culto). */
    eEquipe: eLideranca || eTelao,
    eLideranca,
    /** Avisos e nomes de visitantes no telão: Mídia, Recepção e Sonoplastia. */
    eTelao,
    /** Roteiro do culto: pastores (super admin), Mídia e Sonoplastia. */
    eRoteiro: daArea("midia", "sonoplastia"),
    /** Super admin: tudo, inclusive pessoas e acessos. */
    eAdmin,
    /** Edita o site inteiro (super admin e "editor do site", que entra por convite). */
    eEditor: eAdmin || lista.includes("editor"),
    /** Cuida da agenda de eventos da igreja. */
    eSecretaria: eAdmin || lista.includes("secretaria"),
    eLider: gruposLiderados.length > 0,
    /** Vice-líder: só cuida da escala do grupo. */
    eVice: gruposEscala.length > gruposLiderados.length,
    /** Abre a área dos professores: quem ensina ou lidera alguma área, e quem edita o site. */
    eEnsino: eAdmin || lista.includes("editor") || lista.includes("instrutor") || areasEnsino.length > 0 || gruposLiderados.length > 0,
    /** Professor de todas as áreas: cuida das Trilhas inteiras (cursos, módulos, aulas e provas). */
    eProfessor: eAdmin || lista.includes("instrutor"),
    eColaborador: gruposColaborados.length > 0,
    /** Editor do blog: escreve notícias que o super admin aprova. Super admin e editor geral também cuidam do blog. */
    eBlog: eAdmin || lista.includes("editor") || lista.includes("blog"),
  };
});

export type Usuario = NonNullable<Awaited<ReturnType<typeof usuarioAtual>>>;
