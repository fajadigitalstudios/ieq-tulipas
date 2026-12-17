import Link from "next/link";
import { Container } from "@/components/ui";
import { Selo } from "@/components/icone";
import { EditorDocumento } from "@/components/editor-documento";
import { EditorDevocional } from "@/components/editor-devocional";
import { MontarPorTema } from "@/components/montar-por-tema";
import { livrosOpcoes } from "@/lib/livros-opcoes";
import { lerTrecho } from "@/lib/devocional";
import { temaEsboco, type TemaEsboco } from "@/conteudo/temas-esboco";

async function textoDe(ref: string) {
  const t = await lerTrecho(ref);
  return t ? t.versiculos.map(([, v]) => v).join(" ") : "";
}

/** Base pronta a partir de um tema: pontos com versículos, recomendados e aplicação. */
async function baseDoTema(t: TemaEsboco) {
  const [pontos, recomendados] = await Promise.all([
    Promise.all(t.pontos.map(async (p) => ({ ...p, texto: await textoDe(p.ref) }))),
    Promise.all(t.recomendados.map(async (ref) => ({ ref, texto: await textoDe(ref) }))),
  ]);
  return { pontos, recomendados };
}

export default async function NovoDocumento({ searchParams }: PageProps<"/estudar/meus-documentos/novo">) {
  const sp = await searchParams;
  const tipo = sp.tipo === "esboco" ? "esboco" : "devocional";
  const modelo = typeof sp.modelo === "string" ? sp.modelo : "livre";
  const pregacao = typeof sp.pregacao === "string" ? sp.pregacao : undefined;
  // Vindo da Bíblia: o devocional já começa com o versículo escolhido
  const ref = typeof sp.ref === "string" ? sp.ref.slice(0, 80) : "";
  const texto = typeof sp.texto === "string" ? sp.texto.slice(0, 1500) : "";
  const modo = sp.modo === "tema" ? "tema" : sp.modo === "livre" || ref || pregacao ? "livre" : null;
  const tema = modo === "tema" && typeof sp.tema === "string" ? temaEsboco(sp.tema) : undefined;
  const base = tema ? await baseDoTema(tema) : null;
  const aqui = `/estudar/meus-documentos/novo?tipo=${tipo}`;

  let corpo: React.ReactNode;
  if (!modo) {
    corpo = (
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href={`${aqui}&modo=livre`} className="flex flex-col gap-3 rounded-3xl border-2 border-linha p-5 transition hover:-translate-y-0.5 hover:border-texto">
          <Selo nome="lapis" tom="amarelo" />
          <strong className="font-titulo text-3xl leading-none tracking-wide">Montar livre</strong>
          <span className="text-apagado">Você escreve do seu jeito e escolhe os versículos na Bíblia.</span>
        </Link>
        <Link href={`${aqui}&modo=tema`} className="flex flex-col gap-3 rounded-3xl border-2 border-linha p-5 transition hover:-translate-y-0.5 hover:border-texto">
          <Selo nome="bussola" tom="azul" />
          <strong className="font-titulo text-3xl leading-none tracking-wide">Montar por tema</strong>
          <span className="text-apagado">Diga o que você está vivendo e receba temas com pontos de pregação e versículos para começar.</span>
        </Link>
      </div>
    );
  } else if (modo === "tema" && !tema) {
    corpo = <MontarPorTema tipo={tipo} />;
  } else if (tipo === "devocional") {
    const inicial =
      tema && base
        ? {
            tema: tema.titulo,
            base: tema.base,
            introducao: tema.ideia,
            versiculos: base.pontos.map((p) => ({ ref: p.ref, texto: p.texto, nota: `${p.titulo}. ` })),
            aplicacao: tema.aplicacao,
          }
        : ref
          ? { base: ref, versiculos: [{ ref, texto, nota: "" }] }
          : undefined;
    corpo = <EditorDevocional livros={livrosOpcoes()} inicial={inicial} sugeridos={base?.recomendados} />;
  } else {
    const inicial =
      tema && base
        ? {
            titulo: tema.titulo,
            conteudo: {
              passagem: tema.base,
              pontos: base.pontos.map((p) => `${p.titulo} (${p.ref})`),
              texto: [
                `Ideia central: ${tema.ideia}`,
                ...base.pontos.map((p, i) => `${i + 1}. ${p.titulo}\n${p.ref}: "${p.texto}"\n`),
                `Versículos recomendados:\n${base.recomendados.map((r) => `- ${r.ref}: "${r.texto}"`).join("\n")}`,
              ].join("\n\n"),
              aplicacao: tema.aplicacao,
            },
          }
        : undefined;
    corpo = <EditorDocumento tipo={tipo} modelo={tema ? "pregacao" : modelo} pregacaoId={pregacao} inicial={inicial} />;
  }

  return (
    <>
      <header className={tipo === "esboco" ? "bg-azul-claro" : "bg-amarelo"}>
        <Container className="max-w-3xl py-6 sm:py-10">
          <Link href={modo ? aqui : "/estudar/meus-documentos"} className="text-sm font-medium text-texto/70 hover:text-texto">
            ← {modo ? "Voltar" : "Meus textos"}
          </Link>
          <h1 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{tipo === "esboco" ? "Montar meu esboço" : "Montar meu devocional"}</h1>
          <p className="mt-2 text-sm text-texto/75">
            {!modo
              ? "Como você quer começar?"
              : modo === "tema" && !tema
                ? "Escolha o que você está vivendo e veja temas prontos para usar de base."
                : tema
                  ? "A base já está pronta. Agora é só completar do seu jeito e salvar."
                  : tipo === "esboco"
                    ? "Organize a ideia, a passagem e os pontos principais."
                    : "4 passos: tema, versículos, anotações e oração. Depois é só salvar em PDF."}
          </p>
        </Container>
      </header>
      <Container className="max-w-3xl py-6 sm:py-10">{corpo}</Container>
    </>
  );
}
