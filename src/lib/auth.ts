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

  const [{ data: perfil }, { data: papeis }, { data: liderancas }] = await Promise.all([
    supabase.from("perfis").select("id, nome, apelido, avatar_url, idioma").eq("id", id).maybeSingle(),
    supabase.from("papeis_usuarios").select("papel").eq("user_id", id),
    supabase.from("grupo_membros").select("grupo_id, funcao").eq("user_id", id).in("funcao", ["lider", "vice_lider", "colaborador"]).eq("status", "ativo"),
  ]);

  const lista = (papeis ?? []).map((p) => p.papel);
  const eAdmin = lista.includes("admin");
  /** Grupos que a pessoa lidera (líder edita só estes). */
  const gruposLiderados = (liderancas ?? []).filter((l) => l.funcao === "lider").map((l) => l.grupo_id);
  /** Grupos em que a pessoa colabora: envia conteúdo que o líder aprova. */
  const gruposColaborados = (liderancas ?? []).filter((l) => l.funcao === "colaborador").map((l) => l.grupo_id);
  /** Grupos em que a pessoa monta a escala: líder e vice-líder. */
  const gruposEscala = (liderancas ?? []).filter((l) => l.funcao !== "colaborador").map((l) => l.grupo_id);
  return {
    id,
    email: (data?.claims?.email as string | undefined) ?? null,
    perfil,
    papeis: lista,
    gruposLiderados,
    gruposColaborados,
    gruposEscala,
    /** Tem acesso ao painel (qualquer papel ou liderança de grupo). */
    eEquipe: lista.length > 0 || gruposEscala.length > 0 || gruposColaborados.length > 0,
    /** Super admin: tudo, inclusive pessoas e acessos. */
    eAdmin,
    /** Edita o site inteiro (super admin e "editor do site", que entra por convite). */
    eEditor: eAdmin || lista.includes("editor"),
    /** Cuida da agenda de eventos da igreja. */
    eSecretaria: eAdmin || lista.includes("secretaria"),
    eLider: gruposLiderados.length > 0,
    /** Vice-líder: só cuida da escala do grupo. */
    eVice: gruposEscala.length > gruposLiderados.length,
    /** Professor: cuida das Trilhas (cursos, módulos, aulas e provas). */
    eProfessor: eAdmin || lista.includes("instrutor"),
    eColaborador: gruposColaborados.length > 0,
    /** Editor do blog: escreve notícias que o super admin aprova. Super admin e editor geral também cuidam do blog. */
    eBlog: eAdmin || lista.includes("editor") || lista.includes("blog"),
  };
});

export type Usuario = NonNullable<Awaited<ReturnType<typeof usuarioAtual>>>;
