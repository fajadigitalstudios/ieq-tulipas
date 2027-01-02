import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/link";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { copiarAulaPronta } from "@/lib/acoes/professores";
import { alternarVisivel } from "@/lib/acoes/visibilidade";
import { TIPOS_ATIVIDADE } from "@/config/painel";
import { AULAS_KIDS } from "@/config/aulas-kids";
import { DesenhoLinha } from "@/components/kids/professor/folhas";
import { TopoPainel } from "@/components/painel/topo";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { Container, Vazio } from "@/components/ui";

export const metadata: Metadata = { title: "Professores" };

/** Áreas que usam as aulas prontas do Kids. */
const comAulasProntas = (a: { grupos: { slug: string } | null }) => ["gm-criancas", "gm-juniores"].includes(a.grupos?.slug ?? "");

/** Área interna dos professores: as atividades, as aulas prontas e os cursos de cada área. */
export default async function Professores({ searchParams }: PageProps<"/painel/professores">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u?.eEnsino) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const { data: lista } = await db.from("areas_ensino").select("id, nome, grupo_id, curso_id, grupos(slug, status)").order("ordem");
  const areas = lista?.filter((a) => u.eEditor || u.eProfessor || u.areasEnsino.some((e) => e.id === a.id) || (a.grupo_id && u.gruposLiderados.includes(a.grupo_id)));
  // Uma área só: abre direto
  const area = areas?.find((a) => a.id === sp.area) ?? (areas?.length === 1 ? areas[0] : undefined);
  const inicio = { href: "/painel", rotulo: "Início do painel" };

  if (!area) {
    const [{ data: atividades }, { data: nomeados }] = await Promise.all([
      db.from("atividades_area").select("area_id"),
      u.eAdmin ? db.from("professores_area").select("area_id, perfis(nome, apelido)") : { data: null },
    ]);
    return (
      <Container className="max-w-4xl py-6 sm:py-10">
        <TopoPainel titulo="Professores" resumo="Escolha a área para ver as atividades e os cursos dela." voltar={inicio} cor="roxo" icone="capelo">
          {u.eAdmin && (
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/painel/pessoas" className="flex min-h-12 items-center rounded-full bg-white px-6 font-semibold text-zinc-900">
                Escolher os professores
              </Link>
              <Link href="/painel/conteudo/areas-ensino?voltar=/painel/professores" className="flex min-h-12 items-center rounded-full bg-black/15 px-6 font-semibold">
                Criar ou mudar áreas
              </Link>
            </div>
          )}
        </TopoPainel>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {areas?.map((a) => {
            const n = (atividades ?? []).filter((x) => x.area_id === a.id).length + (comAulasProntas(a) ? AULAS_KIDS.length : 0);
            const nomes = (nomeados ?? []).flatMap((x) => (x.area_id === a.id ? [x.perfis?.nome || x.perfis?.apelido || "sem nome"] : []));
            return (
              <li key={a.id}>
                <Link href={`/painel/professores?area=${a.id}`} className="flex h-full min-h-16 items-center justify-between gap-3 rounded-2xl border border-linha p-4 hover:border-texto">
                  <span className="min-w-0">
                    <strong className="block leading-snug">{a.nome}</strong>
                    <span className="block text-sm text-apagado">{n === 1 ? "1 atividade" : n ? `${n} atividades` : "Nenhuma atividade"}</span>
                    {u.eAdmin && <span className="block text-sm text-apagado">{nomes.length ? `Professores: ${nomes.join(", ")}` : "Sem professor"}</span>}
                  </span>
                  <Icone nome="seta" className="h-5 w-5 shrink-0" />
                </Link>
              </li>
            );
          })}
        </ul>
        {!areas?.length && <div className="mt-6"><Vazio>A sua área ainda não está na lista. Peça ao super admin para criar.</Vazio></div>}
      </Container>
    );
  }

  const aqui = `/painel/professores?area=${area.id}`;
  const { data: atividades } = await db.from("atividades_area").select("id, titulo, tipo, passagem, idade").eq("area_id", area.id).order("criado_em", { ascending: false });
  const { data: trilhas } = area.grupo_id ? await db.from("trilhas").select("id, titulo, categoria").eq("grupo_id", area.grupo_id).order("ordem") : { data: [] };
  const cursos = [
    ...(trilhas ?? []).map((t) => ({ nome: t.categoria === "grupos" ? "Cursos da área" : t.titulo, href: `cursos?f=trilha_id:${t.id}` })),
    ...(area.curso_id ? [{ nome: "Aulas do curso", href: `aulas?f=curso_id:${area.curso_id}` }] : []),
  ];
  const titulo = "font-titulo text-3xl leading-none tracking-wide";

  return (
    <Container className="max-w-4xl py-6 sm:py-10">
      <TopoPainel titulo={area.nome} resumo="Só quem ensina ou lidera esta área vê as atividades." voltar={(areas?.length ?? 0) > 1 ? { href: "/painel/professores", rotulo: "Todas as áreas" } : inicio} cor="roxo" icone="capelo">
        <Link href={`/painel/conteudo/atividades/novo?f=area_id:${area.id}&voltar=${encodeURIComponent(aqui)}`} className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-white px-6 font-semibold text-zinc-900 sm:inline-flex">
          + Nova atividade
        </Link>
      </TopoPainel>
      <div className="mt-4 space-y-2">
        {sp.apagado && <Aviso tipo="ok">Atividade apagada.</Aviso>}
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      </div>

      {/* A Escola Bíblica começa escondida: um toque libera, outro esconde */}
      {u.eEditor && area.grupo_id && (area.grupos?.status === "rascunho" || area.grupos?.slug === "ensino-biblico") && (
        <form action={alternarVisivel} className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amarelo-claro p-4">
          <input type="hidden" name="tabela" value="grupos" />
          <input type="hidden" name="id" value={area.grupo_id} />
          <input type="hidden" name="mostrar" value={area.grupos.status === "publicado" ? "0" : "1"} />
          <p className="min-w-0 flex-1 basis-56">
            <strong className="block">{area.grupos.status === "publicado" ? "O grupo está no site" : "O grupo está escondido"}</strong>
            <span className="block text-sm">{area.grupos.status === "publicado" ? "Todos veem a página dele em Grupos." : "Só a equipe vê. Os cursos continuam no site."}</span>
          </p>
          <button className="min-h-12 w-full rounded-full bg-texto px-6 font-semibold text-fundo sm:w-auto">{area.grupos.status === "publicado" ? "Esconder do site" : "Mostrar no site"}</button>
        </form>
      )}

      <section className="mt-6">
        <h2 className={titulo}>Atividades da área</h2>
        {atividades?.length ? (
          <ul className="mt-3 divide-y divide-linha rounded-2xl border border-linha">
            {atividades.map((a) => (
              <li key={a.id} className="flex items-stretch">
                <Link href={`/painel/professores/${a.id}`} className="min-w-0 flex-1 p-4 hover:bg-suave">
                  <strong className="block leading-snug">{a.titulo}</strong>
                  <span className="block text-sm text-apagado">{[TIPOS_ATIVIDADE.find(([t]) => t === a.tipo)?.[1], a.passagem, a.idade].filter(Boolean).join(" · ")}</span>
                </Link>
                <Link href={`/painel/conteudo/atividades/${a.id}?voltar=${encodeURIComponent(aqui)}`} aria-label={`Mudar ${a.titulo}`} className="grid w-16 shrink-0 place-items-center border-l border-linha hover:bg-suave">
                  <Icone nome="editar" className="h-5 w-5" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3"><Vazio>Nenhuma atividade ainda. Toque em “Nova atividade” para criar a primeira.</Vazio></div>
        )}
      </section>

      {comAulasProntas(area) && (
        <section className="mt-10">
          <h2 className={titulo}>Aulas prontas</h2>
          <p className="mt-1 text-apagado">Imprima como está ou faça uma cópia para mudar do seu jeito.</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {AULAS_KIDS.map((a) => (
              <li key={a.slug} className="flex gap-3 rounded-2xl border border-linha p-3">
                <DesenhoLinha slug={a.desenho} className="w-20 shrink-0 self-start overflow-hidden rounded-xl bg-white" />
                <div className="min-w-0 flex-1">
                  <strong className="block leading-snug">{a.titulo}</strong>
                  <span className="block text-sm text-apagado">{a.texto}</span>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm font-semibold">
                    <Link href={`/kids/professor/${a.slug}`} target="_blank" aria-label={`Ver e imprimir ${a.titulo}`} className="flex min-h-11 items-center rounded-full border border-linha px-4">Ver e imprimir</Link>
                    <form action={copiarAulaPronta}>
                      <input type="hidden" name="aula" value={a.slug} />
                      <input type="hidden" name="grupo" value={area.id} />
                      <button aria-label={`Copiar e mudar ${a.titulo}`} className="min-h-11 rounded-full bg-texto px-4 text-fundo">Copiar e mudar</button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/kids/professor" target="_blank" className="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Desenhos para imprimir e pintar</Link>
        </section>
      )}

      {!!cursos.length && (
        <section className="mt-10">
          <h2 className={titulo}>Trilhas e cursos</h2>
          <p className="mt-1 text-apagado">O que você publicar aqui aparece no site, nas Trilhas.</p>
          <ul className="mt-3 divide-y divide-linha rounded-2xl border border-linha">
            {cursos.map((c) => (
              <li key={c.href}>
                <Link href={`/painel/conteudo/${c.href}&voltar=${encodeURIComponent(aqui)}`} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 font-semibold hover:bg-suave">
                  {c.nome}
                  <Icone nome="seta" className="h-5 w-5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
