import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { inscrever, cancelarInscricao } from "@/lib/acoes/participacao";
import Link from "next/link";
import Image from "next/image";
import { AvisoDemo, Botao, Container, Selo, botaoForm } from "@/components/ui";
import { linkGoogleAgenda, tipoEvento } from "@/lib/eventos";
import { codigoInstagram } from "@/lib/instagram";
import { Icone } from "@/components/icone";
import { siteUrl } from "@/lib/dados";
import { Markdown } from "@/components/markdown";
import { Aviso } from "@/components/aviso";
import { BotaoCompartilhar } from "@/components/compartilhar";
import { estadoEvento, hora, partesData, rotuloDia, rotuloEstado } from "@/lib/tempo";

export async function generateMetadata({ params }: PageProps<"/agenda/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("eventos").select("titulo, descricao, arte_url, imagem_url").eq("slug", slug).maybeSingle();
  const imagem = data?.arte_url ?? data?.imagem_url;
  return {
    title: data?.titulo ?? "Evento",
    ...(data?.descricao && { description: data.descricao.slice(0, 160) }),
    ...(imagem && { openGraph: { title: data?.titulo, images: [imagem] } }),
  };
}

const msgInscricao: Record<string, [string, "ok" | "erro" | "info"]> = {
  confirmada: ["Inscrição confirmada!", "ok"],
  espera: ["As vagas acabaram: você entrou na lista de espera e será avisado se abrir vaga.", "info"],
  cancelada: ["Inscrição cancelada.", "info"],
  erro: ["Não foi possível concluir. Tente de novo.", "erro"],
};

export default async function Evento({ params, searchParams }: PageProps<"/agenda/[slug]">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const supabase = await criarClienteServidor();
  const { data: e } = await supabase.from("eventos").select("*").eq("slug", slug).maybeSingle();
  if (!e) notFound();

  const usuario = await usuarioAtual();
  const { data: albuns } = await supabase.from("galerias").select("slug, titulo, capa_url, primeira:galeria_fotos(url, ordem)").eq("evento_id", e.id).eq("status", "publicado").order("ordem", { referencedTable: "primeira" }).limit(1, { referencedTable: "primeira" });
  const minha = usuario
    ? (await supabase.from("inscricoes").select("id, status").eq("evento_id", e.id).eq("user_id", usuario.id).neq("status", "cancelada").maybeSingle()).data
    : null;

  const est = estadoEvento(e);
  const voltar = `/agenda/${e.slug}`;
  const msg = typeof sp.inscricao === "string" ? msgInscricao[sp.inscricao] : null;
  const t = tipoEvento(e.tipo);
  const d = partesData(e.inicio);
  const mapa = e.local ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.local)}` : null;

  return (
    <>
      <AvisoDemo mostrar={e.demo} />
      <header className="relative overflow-hidden bg-linear-to-br from-zinc-950 via-zinc-900 to-roxo/45 text-white">
        {e.imagem_url && <Image src={e.imagem_url} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />}
        <Container className="relative py-6 sm:py-12">
          <Link href="/agenda" className="text-sm font-semibold text-white/80 hover:text-white">
            ← Agenda
          </Link>
          <div className="mt-4 flex items-start gap-4">
            <span className="flex w-16 shrink-0 flex-col items-center overflow-hidden rounded-2xl bg-white text-center text-zinc-900 sm:w-20">
              <span className="w-full bg-vermelho py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">{d.mes}</span>
              <span className="font-titulo text-4xl leading-tight sm:text-5xl">{d.dia}</span>
              <span className="-mt-1 pb-1 text-[11px] font-semibold uppercase text-zinc-500">{d.semana}</span>
            </span>
            <div className="min-w-0">
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${t.cor}`}>
                <Icone nome={t.icone} className="h-3.5 w-3.5" /> {t.rotulo}
              </span>
              <h1 className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{e.titulo}</h1>
              {est !== "em_breve" && (
                <div className="mt-2">
                  <Selo cor={est === "ao_vivo" ? "vermelho" : est === "disponivel" ? "verde" : "zinc"}>{rotuloEstado[est]}</Selo>
                </div>
              )}
            </div>
          </div>
        </Container>
      </header>
      <Container className="grid gap-6 py-6 sm:gap-10 sm:py-10 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          {e.arte_url && (
            <a href={e.arte_url} target="_blank" rel="noopener noreferrer" aria-label="Abrir a arte em tamanho grande" className="mb-6 block">
              <Image src={e.arte_url} alt={`Arte de divulgação: ${e.titulo}`} width={1080} height={1350} priority sizes="(max-width: 640px) 100vw, 512px" className="mx-auto h-auto w-full max-w-lg rounded-3xl" />
            </a>
          )}
          {e.arte_url && e.descricao && (
            <div className="mb-6 text-lg">
              <Markdown texto={e.descricao} />
            </div>
          )}
          <ul className="mb-6 divide-y divide-linha rounded-2xl border border-linha">
            <li className="flex items-center gap-3 p-4">
              <Icone nome="calendario" className="h-6 w-6 text-roxo" />
              <span>
                <span className="block font-semibold first-letter:uppercase">{rotuloDia(e.inicio)}</span>
                <span className="text-sm text-apagado">
                  {hora(e.inicio)}
                  {e.fim && ` às ${hora(e.fim)}`} · horário de Brasília
                </span>
              </span>
            </li>
            {e.local && (
              <li>
                <a href={mapa!} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 hover:bg-suave">
                  <Icone nome="pino" className="h-6 w-6 text-vermelho" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{e.local}</span>
                    <span className="text-sm text-apagado">Abrir no mapa</span>
                  </span>
                  <span aria-hidden>›</span>
                </a>
              </li>
            )}
            {est === "em_breve" && (
              <li>
                <a href={linkGoogleAgenda(e, `${siteUrl()}${voltar}`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 hover:bg-suave">
                  <Icone nome="sino" className="h-6 w-6 text-amarelo-escuro" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">Salvar na minha agenda</span>
                    <span className="text-sm text-apagado">Google Agenda, com lembrete</span>
                  </span>
                  <span aria-hidden>›</span>
                </a>
              </li>
            )}
          </ul>
          {!e.arte_url && <Markdown texto={e.descricao} />}
          <div className="mt-6 flex flex-wrap gap-3">
            {est === "ao_vivo" && e.ao_vivo_url && <Botao href={e.ao_vivo_url} externo>Assistir ao vivo</Botao>}
            {est === "disponivel" && e.gravacao_url && <Botao href={e.gravacao_url} externo>Assistir gravação</Botao>}
            {e.link_online && <Botao href={e.link_online} externo variante="contorno">Link online</Botao>}
            {e.instagram_url && codigoInstagram(e.instagram_url) && <Botao href={`https://www.instagram.com/p/${codigoInstagram(e.instagram_url)}/`} externo variante="contorno">Ver no Instagram</Botao>}
            <BotaoCompartilhar titulo={e.titulo} caminho={voltar} />
          </div>
          {albuns?.map((a) => {
            const capa = a.capa_url ?? a.primeira[0]?.url;
            return (
              <Link key={a.slug} href={`/fotos/${a.slug}`} className="mt-6 flex items-center gap-4 rounded-2xl bg-zinc-950 p-3 text-white transition hover:-translate-y-0.5">
                <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-white/10">
                  {capa && <Image src={capa} alt="" fill sizes="96px" className="object-cover" />}
                </span>
                <span className="flex-1">
                  <span className="block text-xs font-bold uppercase tracking-widest text-amarelo"><Icone nome="camera" className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />Fotos</span>
                  <span className="block font-semibold">{a.titulo}</span>
                </span>
                <span className="text-2xl" aria-hidden>›</span>
              </Link>
            );
          })}
        </div>

        {e.vagas != null && (
          <aside className="order-first h-fit rounded-3xl bg-suave p-5 sm:p-6 lg:sticky lg:top-24 lg:order-none">
            <h2 className="font-titulo text-3xl tracking-wide">Inscrição</h2>
            <p className="text-apagado">{e.vagas} vagas</p>
            {msg && <div className="mt-3"><Aviso tipo={msg[1]}>{msg[0]}</Aviso></div>}
            {minha ? (
              <form action={cancelarInscricao} className="mt-4 space-y-3">
                <p className="font-semibold">{minha.status === "espera" ? "Você está na lista de espera." : "Você está inscrito."}</p>
                <input type="hidden" name="id" value={minha.id} />
                <input type="hidden" name="voltar" value={voltar} />
                <button className="font-semibold underline underline-offset-4">Cancelar inscrição</button>
              </form>
            ) : e.inscricao_aberta ? (
              usuario ? (
                <form action={inscrever} className="mt-4">
                  <input type="hidden" name="evento_id" value={e.id} />
                  <input type="hidden" name="voltar" value={voltar} />
                  <input type="hidden" name="chave" value={`${usuario.id}:${e.id}`} />
                  <button className={`${botaoForm} w-full`}>Quero me inscrever</button>
                </form>
              ) : (
                <div className="mt-4">
                  <Botao href={`/entrar?voltar=${voltar}`} className="w-full">Entrar para se inscrever</Botao>
                </div>
              )
            ) : (
              <p className="mt-4 text-apagado">Inscrições fechadas.</p>
            )}
          </aside>
        )}
      </Container>
    </>
  );
}
