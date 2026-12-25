import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { inscrever, cancelarInscricao } from "@/lib/acoes/participacao";
import Link from "@/components/link";
import Image from "next/image";
import { AvisoDemo, Botao, Container, Selo, botaoForm } from "@/components/ui";
import { linkGoogleAgenda, tipoEvento } from "@/lib/eventos";
import { codigoInstagram } from "@/lib/instagram";
import { Icone } from "@/components/icone";
import { siteUrl } from "@/lib/dados";
import { igreja } from "@/config/igreja";
import { Markdown } from "@/components/markdown";
import { Aviso } from "@/components/aviso";
import { BotaoCompartilhar } from "@/components/compartilhar";
import { DadosGoogle } from "@/components/dados-google";
import { dataLonga, estadoEvento, hora, partesData, rotuloDia, rotuloEstado } from "@/lib/tempo";

export async function generateMetadata({ params }: PageProps<"/agenda/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("eventos").select("titulo, inicio, descricao, arte_url, imagem_url").eq("slug", slug).maybeSingle();
  const imagem = data?.arte_url ?? data?.imagem_url;
  return {
    title: data ? `${data.titulo}, ${dataLonga(data.inicio)}` : "Evento",
    ...(data && { description: data.descricao?.slice(0, 160) || `${data.titulo}: ${dataLonga(data.inicio)}, às ${hora(data.inicio)}, na Igreja Quadrangular Tulipas, em Jundiaí. Veja o endereço e como chegar.` }),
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
  // Na nossa igreja, o mapa é o do rodapé; em outro lugar, vale o endereço do evento
  const aqui = !e.endereco && /^(na |nossa )?igreja$|tulipas/i.test(e.local ?? "");
  const mapa = aqui ? "#visita" : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.endereco ?? e.local ?? "")}`;

  return (
    <>
      {!e.demo && e.visibilidade === "publico" && (
        <DadosGoogle
          dados={{
            "@type": "Event",
            name: e.titulo,
            startDate: e.inicio,
            endDate: e.fim ?? undefined,
            description: e.descricao ?? undefined,
            image: e.arte_url ?? e.imagem_url ?? undefined,
            url: `${siteUrl()}/agenda/${e.slug}`,
            location: { "@type": "Place", name: e.local ?? igreja.nome, address: e.endereco ?? igreja.cidade },
            organizer: { "@type": "Church", "@id": `${siteUrl()}/#igreja`, name: igreja.nome, url: siteUrl() },
          }}
        />
      )}
      <AvisoDemo mostrar={e.demo} />
      <header className={`relative overflow-hidden rounded-b-[2.25rem] rounded-br-lg ${e.imagem_url ? "bg-zinc-900 text-white" : "bg-areia"}`}>
        {e.imagem_url && <Image src={e.imagem_url} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />}
        <Container className="relative pb-8 pt-3 sm:pb-12 sm:pt-6">
          <Link href="/agenda" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
            ‹ Agenda
          </Link>
          <div className="mt-2 flex items-start gap-4">
            <span className="grid h-24 w-20 shrink-0 content-center rounded-3xl rounded-br-lg bg-vermelho text-center text-white">
              <span className="font-titulo text-5xl leading-none">{d.dia}</span>
              <span translate="no" className="notranslate text-sm font-bold uppercase leading-tight">{d.mes}</span>
              <span className="text-xs">{d.semana}</span>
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
          <ul className="mb-6 divide-y divide-linha border-y border-linha">
            <li className="flex items-center gap-3 py-4">
              <Icone nome="calendario" className="h-7 w-7" />
              <span>
                <span className="block font-semibold first-letter:uppercase">{rotuloDia(e.inicio)}</span>
                <span className="text-sm text-apagado">
                  {hora(e.inicio)}
                  {e.fim && ` às ${hora(e.fim)}`} · horário de Brasília
                </span>
              </span>
            </li>
            {(e.local || e.endereco) && (
              <li>
                <a href={mapa} {...(!aqui && { target: "_blank", rel: "noopener noreferrer" })} className="flex items-center gap-3 py-4 hover:bg-suave">
                  <Icone nome="pino" className="h-7 w-7" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{e.local ?? e.endereco}</span>
                    {e.local && e.endereco && <span className="block">{e.endereco}</span>}
                    <span className="text-sm text-apagado">Como chegar</span>
                  </span>
                  <span aria-hidden>›</span>
                </a>
              </li>
            )}
            {est === "em_breve" && (
              <li>
                <a href={linkGoogleAgenda(e, `${siteUrl()}${voltar}`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-4 hover:bg-suave">
                  <Icone nome="sino" className="h-7 w-7" />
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
              <Link key={a.slug} href={`/fotos/${a.slug}`} className="mt-6 flex items-center gap-4 rounded-3xl rounded-br-lg bg-suave p-3 transition hover:bg-linha active:scale-[0.98]">
                <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-white/10">
                  {capa && <Image src={capa} alt="" fill sizes="96px" className="object-cover" />}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-bold"><Icone nome="camera" className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />Fotos</span>
                  <span className="block font-semibold">{a.titulo}</span>
                </span>
                <span className="text-2xl" aria-hidden>›</span>
              </Link>
            );
          })}
        </div>

        {e.vagas != null && (
          <aside className="order-first h-fit rounded-[2.25rem] rounded-br-lg bg-suave p-5 sm:p-6 lg:sticky lg:top-24 lg:order-none">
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
