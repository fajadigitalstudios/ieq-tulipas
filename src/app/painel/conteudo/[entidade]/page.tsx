import { notFound } from "next/navigation";
import Link from "@/components/link";
import { entidadePorSlug, idDoRegistro, novoItem } from "@/config/painel";
import { colunaImagem, exigirAcesso, lerLista, textoDaLista, type Registro } from "@/lib/painel";
import { Container, Subtitulo, Vazio, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { BotaoApagar } from "@/components/painel/botao-apagar";
import { apagarRegistro } from "@/lib/acoes/editor";
import { ListaRegistros, type ItemLista } from "@/components/painel/lista-registros";
import { hojeChave } from "@/lib/calendario";

export default async function ListaEntidade({ params, searchParams }: PageProps<"/painel/conteudo/[entidade]">) {
  const [{ entidade }, sp] = await Promise.all([params, searchParams]);
  const e = entidadePorSlug(entidade);
  if (!e) notFound();
  const acesso = await exigirAcesso(e);

  // ?f=coluna:valor filtra pelos itens de um "pai" (ex.: aulas de um curso)
  const f = typeof sp.f === "string" && sp.f.includes(":") ? { coluna: sp.f.split(":")[0], valor: sp.f.split(":").slice(1).join(":") } : undefined;
  const busca = typeof sp.q === "string" ? sp.q : "";
  const voltar = typeof sp.voltar === "string" ? sp.voltar : acesso.u.eEditor ? "/painel/conteudo" : "/painel";
  const { linhas, erro } = await lerLista(e, f, busca, acesso.restrito);
  const qsFiltro = f ? `?f=${encodeURIComponent(`${f.coluna}:${f.valor}`)}&voltar=${encodeURIComponent(voltar)}` : "";
  const aqui = `/painel/conteudo/${e.slug}${qsFiltro}`;

  const item = (r: Registro): ItemLista => {
    const id = idDoRegistro(e, r);
    const img = colunaImagem(e);
    const video = e.slug === "pregacoes";
    const titulo = e.slug === "dias-plano" ? `Dia ${r.dia}` : textoDaLista(e, r, e.titulo) || "(sem título)";
    return {
      id,
      href: `/painel/conteudo/${e.slug}/${encodeURIComponent(id)}${f ? `?voltar=${encodeURIComponent(aqui)}` : ""}`,
      titulo,
      detalhe: e.subtitulo ? textoDaLista(e, r, e.subtitulo) : undefined,
      imagem: ((img && r[img]) || (video && r.midia_id && `https://i.ytimg.com/vi/${r.midia_id}/mqdefault.jpg`) || null) as string | null,
      situacao: typeof r.status === "string" ? r.status : undefined,
      // Os vídeos do canal entram sozinhos: tirar o que não tem a ver precisa ser rápido
      acao: video && acesso.podeApagar ? <BotaoApagar acao={apagarRegistro} entidade={e.slug} id={id} voltar={aqui} nome={`“${titulo}”`} /> : undefined,
    };
  };
  // Agenda: o que vem por aí primeiro, do mais próximo ao mais distante
  const corte = new Date(`${hojeChave()}T00:00:00-03:00`).getTime();
  const futuro = (r: Registro) => new Date(String(r.inicio)).getTime() >= corte;
  const partes: [string, Registro[]][] =
    e.slug === "eventos"
      ? [
          ["Próximos", linhas.filter(futuro).reverse()],
          ["Já passaram", linhas.filter((r) => !futuro(r))],
        ]
      : [["", linhas]];

  return (
    <Container className="max-w-4xl py-6 sm:py-10">
      <Link href={voltar} className="text-sm font-medium text-apagado hover:text-texto">
        ← Voltar
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Subtitulo>{e.nome}</Subtitulo>
          {e.descricao && <p className="text-apagado">{e.descricao}</p>}
          {acesso.restrito && <p className="text-apagado">Você vê aqui só o que é dos grupos que você lidera.</p>}
        </div>
        {acesso.podeCriar && (
          <Link href={`/painel/conteudo/${e.slug}/novo${f ? `?f=${encodeURIComponent(`${f.coluna}:${f.valor}`)}&voltar=${encodeURIComponent(aqui)}` : ""}`} className="flex min-h-12 w-full items-center justify-center rounded-full bg-texto px-5 text-sm font-semibold text-fundo sm:w-auto">
            + {novoItem(e.singular)}
          </Link>
        )}
      </div>

      {e.slug === "devocionais" && acesso.podeCriar && (
        <form action="/painel/conteudo/devocionais/novo" className="mt-5 rounded-3xl bg-amarelo-claro p-5">
          <label htmlFor="dia-devocional" className="block font-bold">
            Mudar o devocional de um dia
          </label>
          <p className="text-sm text-apagado">Escolha a data (até 31/12/2028). O devocional desse dia abre já preenchido para você mudar o que quiser.</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input id="dia-devocional" name="dia" type="date" required min="2026-12-17" max="2028-12-31" className={`${campo} sm:max-w-xs`} />
            <button className="min-h-12 rounded-full bg-texto px-6 font-semibold text-fundo">Abrir esse dia</button>
          </div>
        </form>
      )}
      {!f && (linhas.length > 8 || !!busca) && (
        <form className="mt-5 sm:max-w-sm">
          <input name="q" type="search" defaultValue={busca} placeholder="Buscar pelo título" aria-label="Buscar" className={campo} />
        </form>
      )}
      {sp.apagado && <div className="mt-4"><Aviso tipo="ok">Apagado. Já saiu do site.</Aviso></div>}
      {(erro || typeof sp.erro === "string") && <div className="mt-4"><Aviso tipo="erro">{erro ?? String(sp.erro)}</Aviso></div>}

      <div className="mt-6 space-y-8">
        {!linhas.length && <Vazio>Nada aqui ainda.</Vazio>}
        {partes.map(([nomeParte, lista]) =>
          lista.length ? (
            <section key={nomeParte}>
              {nomeParte && <h3 className="mb-2 font-bold">{nomeParte}</h3>}
              <ListaRegistros itens={lista.map(item)} comImagem={!!colunaImagem(e)} />
            </section>
          ) : null,
        )}
      </div>
    </Container>
  );
}
