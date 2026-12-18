import { notFound, redirect } from "next/navigation";
import { bancoLivre } from "@/lib/painel";
import { devocionalGerado } from "@/lib/devocional-dia";
import Link from "next/link";
import { entidadePorSlug, entidades } from "@/config/painel";
import { exigirAcesso, itemPermitido, lerRegistro, opcoesRelacao } from "@/lib/painel";
import { salvarRegistro, apagarRegistro } from "@/lib/acoes/editor";
import { CampoForm } from "@/components/painel/campo-form";
import { Container, Subtitulo, botaoForm } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { BotaoApagar } from "@/components/painel/botao-apagar";
import { FotosAlbum } from "@/components/painel/fotos-album";
import { PuxarInstagram } from "@/components/painel/puxar-instagram";
import { ItensPlaylist } from "@/components/painel/itens-playlist";

export default async function EditarRegistro({ params, searchParams }: PageProps<"/painel/conteudo/[entidade]/[id]">) {
  const [{ entidade, id: idBruto }, sp] = await Promise.all([params, searchParams]);
  const e = entidadePorSlug(entidade);
  if (!e) notFound();
  const acesso = await exigirAcesso(e);
  const id = decodeURIComponent(idBruto);
  const novo = id === "novo";
  if (novo && !acesso.podeCriar) notFound();

  // Devocional de um dia escolhido: abre o que já existe no painel ou o automático, já preenchido
  const diaEscolhido = e.slug === "devocionais" && novo && typeof sp.dia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.dia) ? sp.dia : null;
  if (diaEscolhido) {
    const db = await bancoLivre();
    const { data: ja } = await db.from("devocionais").select("id").eq("data", diaEscolhido).maybeSingle();
    if (ja) redirect(`/painel/conteudo/devocionais/${ja.id}`);
  }
  const automatico = diaEscolhido ? await devocionalGerado(diaEscolhido) : null;
  const registro = novo
    ? automatico
      ? { data: automatico.data, titulo: automatico.titulo, slug: automatico.slug, frase: automatico.frase, frase_autor: automatico.frase_autor, passagem: automatico.passagem, texto: automatico.texto, oracao: automatico.oracao, status: "publicado", demo: true }
      : null
    : await lerRegistro(e, id);
  if (!novo && (!registro || !itemPermitido(acesso, registro))) notFound();

  // Campo fixado pelo item pai (ex.: novo marco dentro do nível "local")
  const f = typeof sp.f === "string" && sp.f.includes(":") ? { coluna: sp.f.split(":")[0], valor: sp.f.split(":").slice(1).join(":") } : null;
  const voltar = typeof sp.voltar === "string" && sp.voltar.startsWith("/painel") ? sp.voltar : `/painel/conteudo/${e.slug}`;
  const restrito = acesso.restrito;

  // Líder: o evento tem que ser de um grupo dele (campo obrigatório e só com os grupos dele).
  const campos = acesso.campos.filter((c) => novo || !c.soAoCriar).map((c) => (restrito && c.nome === restrito.coluna && c.tipo === "relacao" ? { ...c, obrigatorio: true } : c));
  const opcoes = Object.fromEntries(
    await Promise.all(campos.filter((c) => c.tipo === "relacao" || c.tipo === "relacaoMulti").map(async (c) => [c.nome, await opcoesRelacao(c, restrito && c.nome === restrito.coluna ? restrito.valores : undefined)] as const)),
  );
  const linkSite = registro && !novo && e.verNoSite ? e.verNoSite(registro) : null;
  const tituloAtual = registro ? String(registro[e.titulo] ?? "") : "";

  return (
    <Container className="max-w-3xl py-10">
      <Link href={voltar} className="text-sm font-medium text-apagado hover:text-texto">
        ← Voltar para {e.nome.toLowerCase()}
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <Subtitulo>{diaEscolhido ? `Devocional de ${diaEscolhido.split("-").reverse().join("/")}` : novo ? `Novo ${e.singular}` : tituloAtual || `Editar ${e.singular}`}</Subtitulo>
        {linkSite && (
          <a href={linkSite} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline underline-offset-4">
            Ver no site           </a>
        )}
      </div>

      <div className="mt-4 space-y-2">
        {diaEscolhido && (
          <Aviso tipo="ok">
            {automatico
              ? `Este é o devocional automático de ${diaEscolhido.split("-").reverse().join("/")}. Mude o que quiser e toque em Criar: ele passa a valer no lugar do automático nesse dia.`
              : "Não há devocional automático nessa data. Preencha os campos para criar um."}
          </Aviso>
        )}
        {sp.salvo && <Aviso tipo="ok">Salvo! Já está no site.</Aviso>}
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      </div>

      {!novo && !restrito && !!e.filhos?.length && (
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

      {e.slug === "galerias" && (novo ? <p className="mt-6 rounded-2xl bg-suave p-4 text-sm">Crie o álbum primeiro. Depois de salvar, aparece aqui o botão para enviar as fotos.</p> : <FotosAlbum galeriaId={id} />)}

      {e.slug === "playlists" && (novo ? <p className="mt-6 rounded-2xl bg-suave p-4 text-sm">Crie a playlist primeiro. Depois de salvar, aparece aqui o espaço para colar os links dos vídeos.</p> : <ItensPlaylist playlistId={id} />)}

      <form action={salvarRegistro} className="mt-8 space-y-5">
        <input type="hidden" name="__entidade" value={e.slug} />
        <input type="hidden" name="__id" value={novo ? "novo" : id} />
        <input type="hidden" name="__voltar" value={voltar} />
        {campos.map((c) =>
          f && c.nome === f.coluna && novo ? (
            <input key={c.nome} type="hidden" name={c.nome} value={f.valor} />
          ) : c.nome === "instagram_url" ? (
            <PuxarInstagram key={c.nome} nome={c.nome} valor={String(registro?.[c.nome] ?? "")} />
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

      {!novo && acesso.podeApagar && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 p-4">
          <p className="text-sm text-apagado">Quer só esconder do site? Mude a Situação para Rascunho. Apagar não tem volta.</p>
          <BotaoApagar acao={apagarRegistro} entidade={e.slug} id={id} voltar={voltar} nome={`este ${e.singular}`} />
        </div>
      )}
    </Container>
  );
}
