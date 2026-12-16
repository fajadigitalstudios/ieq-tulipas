import { notFound } from "next/navigation";
import Link from "next/link";
import { entidadePorSlug, idDoRegistro } from "@/config/painel";
import { exigirAcesso, lerLista, textoDaLista } from "@/lib/painel";
import { Container, Selo, Subtitulo, Vazio, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";

const corStatus: Record<string, "verde" | "amarelo" | "zinc" | "azul"> = { publicado: "verde", rascunho: "zinc", agendado: "azul", arquivado: "zinc" };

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

  return (
    <Container className="py-6 sm:py-10">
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
            + Novo {e.singular}
          </Link>
        )}
      </div>

      {!f && (
        <form className="mt-5 sm:max-w-sm">
          <input name="q" type="search" defaultValue={busca} placeholder="🔍 Buscar pelo título" aria-label="Buscar" className={campo} />
        </form>
      )}
      {sp.apagado && <div className="mt-4"><Aviso tipo="ok">Apagado. Já saiu do site.</Aviso></div>}
      {(erro || typeof sp.erro === "string") && <div className="mt-4"><Aviso tipo="erro">{erro ?? String(sp.erro)}</Aviso></div>}

      <div className="mt-6">
        {!linhas.length ? (
          <Vazio>Nada aqui ainda.</Vazio>
        ) : (
          <ul className="divide-y divide-linha rounded-2xl border border-linha">
            {linhas.map((r) => {
              const id = idDoRegistro(e, r);
              return (
                <li key={id}>
                  <Link href={`/painel/conteudo/${e.slug}/${encodeURIComponent(id)}${f ? `?voltar=${encodeURIComponent(aqui)}` : ""}`} className="flex min-h-14 items-center justify-between gap-3 p-4 hover:bg-suave">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{e.slug === "dias-plano" ? `Dia ${r.dia}` : textoDaLista(e, r, e.titulo) || "(sem título)"}</span>
                      {e.subtitulo && <span className="block truncate text-sm text-apagado">{textoDaLista(e, r, e.subtitulo)}</span>}
                    </span>
                    <span className="flex shrink-0 gap-1">
                      {r.demo === true && <Selo cor="amarelo">demo</Selo>}
                      {typeof r.status === "string" && <Selo cor={corStatus[r.status] ?? "zinc"}>{r.status}</Selo>}
                      <span className="pl-1 text-apagado" aria-hidden>›</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Container>
  );
}
