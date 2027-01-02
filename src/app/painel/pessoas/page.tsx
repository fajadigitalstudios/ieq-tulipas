import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { alterarColaborador, alterarLider, alterarPapel } from "@/lib/acoes/pessoas";
import { alterarProfessorArea } from "@/lib/acoes/professores";
import { Container, Vazio, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { ConvitesEditor } from "@/components/painel/convites-editor";
import { siteUrl } from "@/lib/dados";
import { TopoPainel } from "@/components/painel/topo";
import Link from "@/components/link";

export const metadata: Metadata = { title: "Pessoas e acessos" };

/** Acessos que o super admin dá. Uma pessoa pode ter vários (ex.: super admin e líder de grupo). */
const principais = [
  ["admin", "Super admin", "Edita o site inteiro, dá e tira acessos, vê o histórico."],
  ["editor", "Editor do site", "Publica cultos, pregações, playlists, fotos e notícias, e muda o conteúdo do site. Vê quem pediu para entrar nos grupos. Não mexe no Pix nem nos acessos."],
  ["secretaria", "Secretaria", "Cuida da agenda: marca, muda e apaga os eventos da igreja."],
  ["instrutor", "Professor de todas as áreas", "Cuida das Trilhas inteiras: cursos, aulas e provas, e das atividades de todas as áreas."],
  ["blog", "Editor do blog", "Escreve notícias para o blog. O super admin aprova antes de ir para o site."],
] as const;
/** Papéis antigos: só aparecem em quem já tem, para poder tirar. */
const antigos: Record<string, string> = { moderador: "Moderador", lider: "Líder (antigo)" };

type Lidera = { id: string; nome: string }[];

const nomesPapel: Record<string, string> = { admin: "Super admin", editor: "Editor do site", secretaria: "Secretaria", instrutor: "Professor de todas as áreas", blog: "Editor do blog", ...antigos };
const quando = (iso: string) => new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** Linha do tempo: quando cada acesso entrou ou saiu, e quem fez. */
async function Historico({ alvo }: { alvo: string }) {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.rpc("historico_acessos", { p_alvo: alvo });
  if (!data?.length) return <p className="mt-3 rounded-xl bg-suave p-3 text-sm text-apagado">Nenhuma mudança de acesso registrada. Só membro desde que criou a conta.</p>;
  return (
    <ol className="mt-3 space-y-2 border-l-2 border-linha pl-4 text-sm">
      {data.map((h, i) => {
        const ganhou = h.acao === "conceder_papel" || h.acao.startsWith("nomear_");
        const oque = h.papel ? nomesPapel[h.papel] ?? h.papel : `${h.acao.endsWith("professor") ? "Professor" : h.acao.endsWith("vice_lider") ? "Vice-líder" : "Líder"} de ${h.grupo ?? "um grupo apagado"}`;
        return (
          <li key={i} className="relative">
            <span className={`absolute -left-[1.4rem] top-1 h-3 w-3 rounded-full ${ganhou ? "bg-amarelo" : "bg-zinc-400"}`} aria-hidden />
            <strong className={ganhou ? "text-texto" : "text-apagado"}>{ganhou ? "Ganhou" : "Saiu de"} {oque}</strong>
            <span className="block text-xs text-apagado">
              {quando(h.criado_em)} · por {h.por}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function BotaoPapel({ alvo, papel, rotulo, tem, q }: { alvo: string; papel: string; rotulo: string; tem: boolean; q: string }) {
  return (
    <form action={alterarPapel}>
      <input type="hidden" name="alvo" value={alvo} />
      <input type="hidden" name="papel" value={papel} />
      <input type="hidden" name="conceder" value={tem ? "0" : "1"} />
      <input type="hidden" name="q" value={q} />
      <button aria-pressed={tem} title={tem ? `Tirar acesso de ${rotulo}` : `Dar acesso de ${rotulo}`} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${tem ? "border-texto bg-texto text-fundo" : "border-linha text-apagado hover:border-texto"}`}>
        {tem ? "✓ " : "+ "}
        {rotulo}
      </button>
    </form>
  );
}

export default async function Pessoas({ searchParams }: PageProps<"/painel/pessoas">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u?.eAdmin) redirect("/painel?sem_permissao=1");
  const q = typeof sp.q === "string" ? sp.q : "";
  const aberto = typeof sp.historico === "string" ? sp.historico : "";
  const supabase = await criarClienteServidor();
  const [{ data: pessoas }, { data: grupos }, { data: areas }, { data: convites }] = await Promise.all([
    supabase.rpc("buscar_pessoas", { p_busca: q }),
    supabase.from("grupos").select("id, nome").order("nome"),
    supabase.from("areas_ensino").select("id, nome").order("ordem"),
    supabase.from("convites_equipe").select("id, nome, token, vence_em").is("aceito_em", null).is("cancelado_em", null).gt("vence_em", new Date().toISOString()).order("criado_em", { ascending: false }),
  ]);

  const { data: vices } = pessoas?.length ? await supabase.from("grupo_membros").select("user_id, grupos(id, nome)").eq("funcao", "vice_lider").eq("status", "ativo").in("user_id", pessoas.map((p) => p.id)) : { data: [] };

  const { data: ensinam } = pessoas?.length ? await supabase.from("professores_area").select("user_id, areas_ensino(id, nome)").in("user_id", pessoas.map((p) => p.id)) : { data: [] };

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo="Pessoas e acessos" resumo="Aqui você dá acessos a mais. Toda mudança fica no histórico." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="azul" icone="usuario" />
      <p className="mt-4 text-apagado">
        Quem cria conta no site já é <strong className="text-texto">membro</strong>: guarda o próprio progresso, planos, anotações e inscrições.
      </p>
      <p className="mt-2 rounded-xl border-l-4 border-amarelo bg-amarelo-claro p-3 text-sm">
        Os acessos se somam: a mesma pessoa pode ser líder de um grupo e secretaria ao mesmo tempo. Tirar um acesso só tira aquele poder. A conta de membro continua igual, com cursos, planos, anotações, documentos e inscrições. A pessoa também continua no grupo, agora como integrante.
      </p>
      <ul className="mt-4 grid gap-2 text-sm text-apagado sm:grid-cols-2 lg:grid-cols-3">
        {principais.map(([, r, d]) => (
          <li key={r} className="rounded-xl bg-suave p-3">
            <strong className="block text-texto">{r}</strong>
            {d}
          </li>
        ))}
        <li className="rounded-xl bg-suave p-3">
          <strong className="block text-texto">Líder de grupo</strong>
          Edita só o próprio grupo e os eventos dele, monta a escala e vê os interessados.
        </li>
        <li className="rounded-xl bg-suave p-3">
          <strong className="block text-texto">Vice-líder de grupo</strong>
          Monta a escala do grupo junto com o líder. Não mexe na página do grupo.
        </li>
        <li className="rounded-xl bg-suave p-3">
          <strong className="block text-texto">Professor de uma área</strong>
          Cria e muda as atividades e os cursos só daquela área. Não mexe na página do grupo nem na agenda.
        </li>
        <li className="rounded-xl bg-suave p-3">
          <strong className="block text-texto">Colaborador de grupo</strong>
          Envia fotos, vídeos e materiais para a página do grupo. Só aparece depois que o líder (ou o super admin) aprova.
        </li>
      </ul>
      <div className="mt-4 space-y-2">
        {sp.convite === "1" && <Aviso tipo="ok">Convite criado. Agora mande o link para a pessoa.</Aviso>}
        {sp.convite === "0" && <Aviso tipo="ok">Convite cancelado. O link não funciona mais.</Aviso>}
        {sp.ok && <Aviso tipo="ok">Acesso atualizado.</Aviso>}
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      </div>
      <ConvitesEditor abertos={convites ?? []} site={siteUrl()} />
      <form className="mt-8 max-w-sm">
        <input name="q" defaultValue={q} placeholder="Buscar por nome ou e-mail" aria-label="Buscar pessoa" className={campo} />
      </form>
      <p className="mt-2 text-sm text-apagado">A pessoa precisa ter criado a conta no site para aparecer aqui.</p>
      <div className="mt-6 space-y-3">
        {!pessoas?.length && <Vazio>Ninguém encontrado.</Vazio>}
        {pessoas?.map((p) => {
          const lidera = (Array.isArray(p.lidera) ? p.lidera : []) as Lidera;
          const vice = (vices ?? []).flatMap((v) => (v.user_id === p.id && v.grupos ? [v.grupos] : []));
          const ensina = (ensinam ?? []).flatMap((v) => (v.user_id === p.id && v.areas_ensino ? [v.areas_ensino] : []));
          const idsLidera = new Set([...lidera, ...vice].map((g) => g.id));
          const livres = (grupos ?? []).filter((g) => !idsLidera.has(g.id));
          const extras = (p.papeis ?? []).filter((x) => x in antigos);
          const colabora = (Array.isArray(p.colabora) ? p.colabora : []) as Lidera;
          const livresColab = (grupos ?? []).filter((g) => !idsLidera.has(g.id) && !colabora.some((c) => c.id === g.id));
          return (
            <div key={p.id} className="rounded-2xl border border-linha p-4">
              <p className="font-semibold">
                {p.nome || p.apelido || "(sem nome)"} {p.id === u.id && <span className="text-sm text-apagado">(você)</span>}
              </p>
              <p className="text-sm text-apagado">{p.email}</p>

              <div className="mt-3 flex flex-wrap gap-2">
                <span title="Toda conta é membro. Esse acesso não sai." className="rounded-full bg-suave px-3 py-1.5 text-sm font-semibold text-apagado">
                  ✓ Membro
                </span>
                {principais.map(([papel, rotulo]) => (
                  <BotaoPapel key={papel} alvo={p.id} papel={papel} rotulo={rotulo} tem={!!p.papeis?.includes(papel)} q={q} />
                ))}
                {extras.map((papel) => (
                  <BotaoPapel key={papel} alvo={p.id} papel={papel} rotulo={antigos[papel]} tem q={q} />
                ))}
              </div>

              {([["lider", "Líder de:", "liderança de", "+ Nomear líder", lidera], ["vice", "Vice-líder de:", "vice-liderança de", "+ Nomear vice-líder", vice], ["professor", "Professor de:", "professor de", "+ Nomear professor", ensina]] as const).map(([cargo, rotulo, oque, nomear, dele]) => {
              const acao = cargo === "professor" ? alterarProfessorArea : alterarLider;
              const podem = cargo === "professor" ? (areas ?? []).filter((g) => !ensina.some((x) => x.id === g.id)) : livres;
              return (
              <div key={cargo} className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold">{rotulo}</span>
                {!dele.length && <span className="text-apagado">{cargo === "professor" ? "nenhuma área" : "nenhum grupo"}</span>}
                {dele.map((g) => (
                  <form key={g.id} action={acao}>
                    <input type="hidden" name="cargo" value={cargo} />
                    <input type="hidden" name="alvo" value={p.id} />
                    <input type="hidden" name="grupo" value={g.id} />
                    <input type="hidden" name="conceder" value="0" />
                    <input type="hidden" name="q" value={q} />
                    <button title={`Tirar ${oque} ${g.nome}`} className="rounded-full border border-texto bg-texto px-3 py-1.5 font-semibold text-fundo">
                      {g.nome} ✕
                    </button>
                  </form>
                ))}
                {!!podem.length && (
                  <form action={acao} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="cargo" value={cargo} />
                    <input type="hidden" name="alvo" value={p.id} />
                    <input type="hidden" name="conceder" value="1" />
                    <input type="hidden" name="q" value={q} />
                    <select name="grupo" aria-label={cargo === "professor" ? "Área para ser professor" : cargo === "vice" ? "Grupo para ser vice-líder" : "Grupo para liderar"} defaultValue="" className="rounded-full border border-linha bg-fundo px-3 py-1.5">
                      <option value="">{cargo === "professor" ? "Escolher área…" : "Escolher grupo…"}</option>
                      {podem.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nome}
                        </option>
                      ))}
                    </select>
                    <button className="whitespace-nowrap rounded-full border border-linha px-3 py-1.5 font-semibold text-apagado hover:border-texto">{nomear}</button>
                  </form>
                )}
              </div>
              );
              })}

              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold">Colaborador de:</span>
                {!colabora.length && <span className="text-apagado">nenhum grupo</span>}
                {colabora.map((g) => (
                  <form key={g.id} action={alterarColaborador}>
                    <input type="hidden" name="alvo" value={p.id} />
                    <input type="hidden" name="grupo" value={g.id} />
                    <input type="hidden" name="conceder" value="0" />
                    <input type="hidden" name="q" value={q} />
                    <button title={`Tirar colaboração em ${g.nome}`} className="rounded-full border border-roxo bg-roxo-claro px-3 py-1.5 font-semibold text-roxo">
                      {g.nome} ✕
                    </button>
                  </form>
                ))}
                {!!livresColab.length && (
                  <form action={alterarColaborador} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="alvo" value={p.id} />
                    <input type="hidden" name="conceder" value="1" />
                    <input type="hidden" name="q" value={q} />
                    <select name="grupo" aria-label="Grupo para colaborar" defaultValue="" className="rounded-full border border-linha bg-fundo px-3 py-1.5">
                      <option value="">Escolher grupo…</option>
                      {livresColab.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nome}
                        </option>
                      ))}
                    </select>
                    <button className="whitespace-nowrap rounded-full border border-linha px-3 py-1.5 font-semibold text-apagado hover:border-texto">+ Nomear colaborador</button>
                  </form>
                )}
              </div>

              <Link
                href={`/painel/pessoas?q=${encodeURIComponent(q)}${aberto === p.id ? "" : `&historico=${p.id}`}`}
                scroll={false}
                className="mt-3 inline-block text-sm font-semibold underline underline-offset-4"
              >
                {aberto === p.id ? "Esconder histórico" : "Ver histórico de acessos"}
              </Link>
              {aberto === p.id && <Historico alvo={p.id} />}
            </div>
          );
        })}
      </div>
    </Container>
  );
}
