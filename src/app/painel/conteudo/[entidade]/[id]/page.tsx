import { notFound } from "next/navigation";
import Link from "next/link";
import { entidadePorSlug, entidades } from "@/config/painel";
import { exigirEditor, lerRegistro, opcoesRelacao } from "@/lib/painel";
import { salvarRegistro, apagarRegistro } from "@/lib/acoes/editor";
import { CampoForm } from "@/components/painel/campo-form";
import { Container, Subtitulo, botaoForm } from "@/components/ui";
import { Aviso } from "@/components/aviso";

export default async function EditarRegistro({ params, searchParams }: PageProps<"/painel/conteudo/[entidade]/[id]">) {
  const [{ entidade, id: idBruto }, sp] = await Promise.all([params, searchParams]);
  const e = entidadePorSlug(entidade);
  if (!e) notFound();
  await exigirEditor(e);
  const id = decodeURIComponent(idBruto);
  const novo = id === "novo";
  if (novo && e.podeCriar === false) notFound();

  const registro = novo ? null : await lerRegistro(e, id);
  if (!novo && !registro) notFound();

  // Campo fixado pelo item pai (ex.: novo marco dentro do nível "local")
  const f = typeof sp.f === "string" && sp.f.includes(":") ? { coluna: sp.f.split(":")[0], valor: sp.f.split(":").slice(1).join(":") } : null;
  const voltar = typeof sp.voltar === "string" && sp.voltar.startsWith("/painel") ? sp.voltar : `/painel/conteudo/${e.slug}`;

  const campos = e.campos.filter((c) => novo || !c.soAoCriar);
  const opcoes = Object.fromEntries(await Promise.all(campos.filter((c) => c.tipo === "relacao").map(async (c) => [c.nome, await opcoesRelacao(c)] as const)));
  const linkSite = registro && e.verNoSite ? e.verNoSite(registro) : null;
  const tituloAtual = registro ? String(registro[e.titulo] ?? "") : "";

  return (
    <Container className="max-w-3xl py-10">
      <Link href={voltar} className="text-sm font-medium text-apagado hover:text-texto">
        ← Voltar para {e.nome.toLowerCase()}
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <Subtitulo>{novo ? `Novo ${e.singular}` : tituloAtual || `Editar ${e.singular}`}</Subtitulo>
        {linkSite && (
          <a href={linkSite} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline underline-offset-4">
            Ver no site ↗
          </a>
        )}
      </div>

      <div className="mt-4 space-y-2">
        {sp.salvo && <Aviso tipo="ok">Salvo! Já está no site.</Aviso>}
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      </div>

      {!novo && !!e.filhos?.length && (
        <div className="mt-6 flex flex-wrap gap-2">
          {e.filhos.map((fi) => {
            const valorPai = String(registro![fi.fk === "nivel" ? "nivel" : "id"]);
            const filho = entidades.find((x) => x.slug === fi.entidade)!;
            const aqui = `/painel/conteudo/${e.slug}/${encodeURIComponent(id)}`;
            return (
              <Link key={fi.entidade} href={`/painel/conteudo/${filho.slug}?f=${encodeURIComponent(`${fi.fk}:${valorPai}`)}&voltar=${encodeURIComponent(aqui)}`} className="rounded-full border border-texto px-4 py-2 text-sm font-semibold hover:bg-texto hover:text-fundo">
                {fi.rotulo} →
              </Link>
            );
          })}
        </div>
      )}

      <form action={salvarRegistro} className="mt-8 space-y-5">
        <input type="hidden" name="__entidade" value={e.slug} />
        <input type="hidden" name="__id" value={novo ? "novo" : id} />
        <input type="hidden" name="__voltar" value={voltar} />
        {campos.map((c) =>
          f && c.nome === f.coluna && novo ? (
            <input key={c.nome} type="hidden" name={c.nome} value={f.valor} />
          ) : (
            <CampoForm key={c.nome} c={c} registro={registro} opcoes={opcoes[c.nome]} />
          ),
        )}
        <div className="sticky bottom-20 z-10 flex gap-3 rounded-2xl bg-fundo/95 py-3 backdrop-blur md:bottom-4">
          <button className={`${botaoForm} flex-1 sm:flex-none`}>{novo ? "Criar" : "Salvar alterações"}</button>
          <Link href={voltar} className="inline-flex min-h-12 items-center rounded-full border border-linha px-6 font-semibold">
            Cancelar
          </Link>
        </div>
      </form>

      {!novo && e.podeApagar !== false && (
        <details className="mt-10 rounded-2xl border border-red-200 p-4">
          <summary className="cursor-pointer font-semibold text-red-700">Apagar este {e.singular}</summary>
          <form action={apagarRegistro} className="mt-3 space-y-3">
            <input type="hidden" name="__entidade" value={e.slug} />
            <input type="hidden" name="__id" value={id} />
            <input type="hidden" name="__voltar" value={voltar} />
            <p className="text-sm text-apagado">Isto não pode ser desfeito. Se quiser só esconder do site, mude a Situação para Rascunho ou Arquivado.</p>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="confirmar" /> Sim, quero apagar
            </label>
            <button className="rounded-full bg-red-700 px-5 py-2 text-sm font-semibold text-white">Apagar</button>
          </form>
        </details>
      )}
    </Container>
  );
}
