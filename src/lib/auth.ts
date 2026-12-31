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
    supabase.from("grupo_membros").select("grupo_id, funcao, grupos(slug)").eq("user_id", id).eq("status", "ativo"),
  ]);

  const lista = (papeis ?? []).map((p) => p.papel);
  const eAdmin = lista.includes("admin");
  /** Grupos que a pessoa lidera (líder edita só estes). */
  const gruposLiderados = (liderancas ?? []).filter((l) => l.funcao === "lider").map((l) => l.grupo_id);
  /** Grupos em que a pessoa colabora: envia conteúdo que o líder aprova. */
  const gruposColaborados = (liderancas ?? []).filter((l) => l.funcao === "colaborador").map((l) => l.grupo_id);
  /** Grupos em que a pessoa monta a escala: líder e vice-líder. */
  const gruposEscala = (liderancas ?? []).filter((l) => l.funcao === "lider" || l.funcao === "vice_lider").map((l) => l.grupo_id);
  /** Integrante confirmado de um destes ministérios (as mesmas regras de `sou_da_area` no banco). */
  const daArea = (...slugs: string[]) => eAdmin || (liderancas ?? []).some((l) => slugs.includes(l.grupos?.slug ?? ""));
  const eTelao = daArea("midia", "recepcao", "sonoplastia");
  /** Tem acesso por papel ou liderança, não só por servir no culto. */
  const eLideranca = lista.length > 0 || gruposEscala.length > 0 || gruposColaborados.length > 0;
  return {
    id,
    email: (data?.claims?.email as string | undefined) ?? null,
    perfil,
    papeis: lista,
    gruposLiderados,
    gruposColaborados,
    gruposEscala,
    /** Todos os grupos em que a pessoa está confirmada. */
    grupos: (liderancas ?? []).map((l) => l.grupo_id),
    /** Tem acesso ao painel (qualquer papel, liderança de grupo ou área do culto). */
    eEquipe: eLideranca || eTelao,
    eLideranca,
    /** Avisos e nomes de visitantes no telão: Mídia, Recepção e Sonoplastia. */
    eTelao,
    /** Roteiro do culto: pastores (super admin), Mídia e Sonoplastia. */
    eRoteiro: daArea("midia", "sonoplastia"),
    /** Perguntas para o pastor: Mídia e pastores. */
    ePerguntas: daArea("midia"),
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
