import { notFound } from "next/navigation";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { DadosGoogle } from "@/components/dados-google";
import { AvisoDemo, Container } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { BotaoCompartilhar } from "@/components/compartilhar";
import { BotaoTocar } from "@/components/player";
import { IconePlay } from "@/components/icones";
import { dataSimples } from "@/lib/tempo";
import { BibliaRapida } from "@/components/biblia-rapida";
import { IframeYoutube } from "@/components/iframe-youtube";

export async function generateMetadata({ params }: PageProps<"/assistir/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("pregacoes").select("titulo, resumo").eq("slug", slug).maybeSingle();
  return { title: data?.titulo ?? "Mensagem", description: data?.resumo ?? undefined };
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default async function Pregacao({ params }: PageProps<"/assistir/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data: p } = await supabase.from("pregacoes").select("*").eq("slug", slug).maybeSingle();
  if (!p) notFound();
  const [{ data: refs }, { data: perguntas }, { data: quiz }, { data: devocional }] = await Promise.all([
    supabase.from("pregacao_referencias").select("*").eq("pregacao_id", p.id).order("ordem"),
    supabase.from("pregacao_perguntas").select("*").eq("pregacao_id", p.id).order("ordem"),
    supabase.from("quizzes").select("id").eq("pregacao_id", p.id).maybeSingle(),
    supabase.from("devocionais").select("slug, titulo").eq("pregacao_id", p.id).eq("status", "publicado").order("data").limit(1).maybeSingle(),
  ]);

  const temVideo = p.midia_provedor === "youtube" && p.midia_id;

  return (
    <>
      {temVideo && !p.demo && (
        <DadosGoogle
          dados={{
            "@type": "VideoObject",
            name: p.titulo,
            description: p.resumo ?? p.titulo,
            thumbnailUrl: `https://i.ytimg.com/vi/${p.midia_id}/hqdefault.jpg`,
            uploadDate: p.data,
            embedUrl: `https://www.youtube.com/embed/${p.midia_id}`,
          }}
        />
      )}
      <AvisoDemo mostrar={p.demo} />
      <Container className="grid gap-6 pb-10 pt-0 sm:gap-10 sm:pt-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <Link href="/assistir" className="hidden text-sm font-semibold text-apagado hover:text-texto sm:mb-3 sm:inline-block">
            ← Assistir
          </Link>
          {temVideo ? (
            <div className={`-mx-5 overflow-hidden bg-texto sm:mx-0 sm:rounded-2xl ${p.orientacao === "vertical" ? "aspect-[9/16] sm:mx-auto sm:max-w-sm" : "aspect-video"}`}>
              <IframeYoutube id={p.midia_id ?? ""} titulo={p.titulo} allow="encrypted-media; picture-in-picture; fullscreen" className="h-full w-full" />
            </div>
          ) : (
            <div className="-mx-5 flex aspect-video items-center justify-center bg-suave text-apagado sm:mx-0 sm:rounded-2xl">Vídeo em breve</div>
          )}
          <h1 className="mt-4 font-titulo text-3xl leading-none tracking-wide sm:text-5xl">{p.titulo}</h1>
          <p className="mt-2 text-sm text-apagado">
            {[p.pregador, dataSimples(p.data)].filter(Boolean).join(" · ")}
            {p.passagem_principal && <> · {p.passagem_principal}</>}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {temVideo && (
              <BotaoTocar midia={{ titulo: p.titulo, subtitulo: p.pregador ?? undefined, provedor: "youtube", id: p.midia_id }} className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-texto px-5 text-sm font-semibold text-fundo">
                <IconePlay className="h-4 w-4" /> Ouvir no mini player
              </BotaoTocar>
            )}
            <BotaoCompartilhar titulo={p.titulo} caminho={`/assistir/${p.slug}`} />
          </div>

          <BibliaRapida
            principal={p.passagem_principal}
            refs={(refs ?? []).map((r) => ({ id: r.id, referencia: r.referencia, frase: r.frase, minuto: r.minuto_seg != null ? mmss(r.minuto_seg) : null }))}
          />

          {p.resumo && <Markdown texto={p.resumo} className="mt-6 sm:mt-8" />}

          {!!p.pontos?.length && (
            <section className="mt-8">
              <h2 className="font-titulo text-3xl tracking-wide">Pontos principais</h2>
              <ol className="mt-3 space-y-2">
                {p.pontos.map((pt, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-titulo text-2xl">{i + 1}</span>
                    <span className="pt-1">{pt}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl bg-suave p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-titulo text-3xl tracking-wide">Depois do culto</h2>
            {p.passagem_principal && <p className="mt-1 text-apagado">Leia: {p.passagem_principal}</p>}
            <ul className="mt-4 space-y-3">
              {perguntas?.map((q) => (
                <li key={q.id} className="rounded-xl bg-fundo p-3 text-sm">
                  <span className="mb-1 block text-sm font-bold text-apagado">{q.tipo === "grupo" ? "Para o grupo" : "Para refletir"}</span>
                  {q.pergunta}
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2">
              <Link href={`/estudar/meus-documentos/novo?tipo=esboco&modelo=pregacao&pregacao=${p.id}`} className="rounded-full bg-texto px-5 py-3 text-center text-sm font-semibold text-fundo">
                Montar meu esboço
              </Link>
              <Link href="/hoje/anotar" className="rounded-full border border-texto px-5 py-3 text-center text-sm font-semibold">
                Anotar a pregação
              </Link>
              {devocional && (
                <Link href={`/devocional/${devocional.slug}`} className="rounded-full bg-amarelo px-5 py-3 text-center text-sm font-semibold text-zinc-900">
                  Devocional da semana: {devocional.titulo}
                </Link>
              )}
              {quiz && (
                <Link href={`/estudar/quiz/${quiz.id}`} className="rounded-full border border-texto px-5 py-3 text-center text-sm font-semibold">
                  Quiz da semana
                </Link>
              )}
            </div>
          </div>
        </aside>
      </Container>
    </>
  );
}
