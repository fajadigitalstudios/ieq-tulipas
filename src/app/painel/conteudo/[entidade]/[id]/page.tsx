import { notFound, redirect } from "next/navigation";
import { bancoLivre } from "@/lib/painel";
import { devocionalGerado } from "@/lib/devocional-dia";
import Link from "@/components/link";
import { entidadePorSlug, entidades, novoItem } from "@/config/painel";
import { escopoDe, exigirAcesso, itemPermitido, lerRegistro, opcoesRelacao } from "@/lib/painel";
import { apagarRegistro } from "@/lib/acoes/editor";
import { FormularioPainel } from "@/components/painel/formulario";
import { Container, PASTILHA_TOPO } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { BotaoApagar } from "@/components/painel/botao-apagar";
import { FotosAlbum } from "@/components/painel/fotos-album";
import { TopoPainel } from "@/components/painel/topo";
import { DiasPlano } from "@/components/painel/dias-plano";
import { livrosOpcoes } from "@/lib/livros-opcoes";
import { criarClienteServidor } from "@/lib/supabase/server";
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
  const filhos = (e.filhos ?? []).filter((fi) => escopoDe(acesso.u, entidades.find((x) => x.slug === fi.entidade)!));
  const diasPlano = e.slug === "planos" && !novo ? ((await (await criarClienteServidor()).from("plano_dias").select("dia, leituras, reflexao").eq("plano_id", id)).data ?? []) : null;
  const linkSite = registro && !novo && e.verNoSite ? e.verNoSite(registro) : null;
  const tituloAtual = registro ? String(registro[e.titulo] ?? "") : "";

  return (
    <Container className="max-w-2xl py-6 sm:py-10">
      <TopoPainel titulo={diaEscolhido ? `Devocional de ${diaEscolhido.split("-").reverse().join("/")}` : novo ? (f?.valor === "celula" ? "Nova célula" : novoItem(e.singular)) : tituloAtual || `Editar ${e.singular}`} voltar={{ href: voltar, rotulo: `Voltar para ${e.nome.toLowerCase()}` }} cor="roxo">
        {linkSite && (
          <a href={linkSite} target="_blank" rel="noopener noreferrer" className={`${PASTILHA_TOPO} mt-4`}>
            Ver no site
          </a>
        )}
      </TopoPainel>

      <div className="mt-4 space-y-2">
        {diaEscolhido && (
          <Aviso tipo="ok">
            {automatico
              ? `Este é o devocional automático de ${diaEscolhido.split("-").reverse().join("/")}. Mude o que quiser e toque em Criar: ele passa a valer no lugar do automático nesse dia.`
              : "Não há devocional automático nessa data. Preencha os campos para criar um."}
          </Aviso>
        )}
        {sp.salvo && (
          <Aviso tipo="ok">
            {registro?.aguardando_aprovacao
              ? "Enviado! Aparece no site assim que o super admin aprovar."
              : e.slug === "atividades"
                ? "Salvo! Só quem ensina ou lidera a área vê."
              : registro?.status === "rascunho"
                ? "Guardado como rascunho. Ainda não aparece no site."
                : registro?.status === "agendado"
                  ? "Salvo! Aparece no site na data que você escolheu."
                  : "Salvo! Já está no site."}
          </Aviso>
        )}
        {sp.semimagem && <Aviso tipo="erro">A arte do Instagram não pôde ser copiada. O resto foi salvo: escolha a imagem abaixo e salve de novo.</Aviso>}
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      </div>

      {!novo && !!filhos.length && (
        <div className="mt-6 flex flex-wrap gap-2">
          {filhos.map((fi) => {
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

      {e.slug === "planos" && novo && <p className="mt-6 rounded-2xl bg-suave p-4 text-sm">Escreva o nome e quantos dias o plano tem. Depois de salvar, aparecem aqui os dias para você escolher as leituras na Bíblia.</p>}
      {diasPlano && (
        <DiasPlano
          key={JSON.stringify([registro!.dias, diasPlano])}
          planoId={id}
          livros={livrosOpcoes()}
          inicial={Array.from({ length: Math.min(400, Math.max(Number(registro!.dias) || 1, ...diasPlano.map((d) => d.dia))) }, (_, i) => {
            const d = diasPlano.find((x) => x.dia === i + 1);
            return { leituras: d?.leituras ?? [], reflexao: d?.reflexao ?? "" };
          })}
        />
      )}
      {diasPlano && <h2 className="mt-12 font-titulo text-3xl leading-none tracking-wide">Nome, capa e quantidade de dias</h2>}

      <FormularioPainel e={e} id={novo ? "novo" : id} voltar={voltar} campos={campos} registro={registro} opcoes={opcoes} fixo={f} pedeAprovacao={e.slug === "eventos" && acesso.u.eSecretaria && !acesso.u.eEditor} />

      {!novo && acesso.podeApagar && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 p-4">
          <p className="text-sm text-apagado">{campos.some((c) => c.nome === "status") && "Quer só esconder? Use o botão “Tirar do site”. "}Apagar não tem volta.</p>
          <BotaoApagar acao={apagarRegistro} entidade={e.slug} id={id} voltar={voltar} nome={`este ${e.singular}`} />
        </div>
      )}
    </Container>
  );
}
