import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container, TopoPagina } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import type { Database } from "@/lib/supabase/database.types";

type Nivel = Database["public"]["Enums"]["nivel_historia"];
const NIVEIS: Nivel[] = ["local", "regional", "estadual", "nacional", "mundial"];

export async function generateMetadata({ params }: PageProps<"/igreja/historia/[nivel]">) {
  const { nivel } = await params;
  return { title: `História — ${nivel}` };
}

export default async function NivelHistoria({ params }: PageProps<"/igreja/historia/[nivel]">) {
  const { nivel } = await params;
  if (!NIVEIS.includes(nivel as Nivel)) notFound();
  const n = nivel as Nivel;

  const supabase = await criarClienteServidor();
  const [{ data: info }, { data: marcos }] = await Promise.all([
    supabase.from("historia_niveis").select("*").eq("nivel", n).maybeSingle(),
    supabase.from("historia_marcos").select("*").eq("nivel", n).order("ordem"),
  ]);
  if (!info) notFound();

  const i = NIVEIS.indexOf(n);
  const fontes = (Array.isArray(info.fontes) ? info.fontes : []) as { titulo: string; url: string }[];
  return (
    <>
      <AvisoDemo mostrar={info.demo} />
      <TopoPagina titulo={info.titulo} resumo={info.subtitulo} voltar={{ href: "/igreja/historia", rotulo: "Nossa história" }} />
      <Container className="max-w-3xl py-10">
        {info.capa_url && <Image src={info.capa_url} alt="" width={1200} height={600} className="mb-8 h-auto w-full rounded-2xl object-cover" />}
        <Markdown texto={info.introducao} />
        {!!marcos?.length && (
          <ol className="mt-8 space-y-6 border-l-2 border-texto pl-6">
            {marcos.map((m) => (
              <li key={m.id}>
                <p className="font-titulo text-3xl tracking-wide">{m.data_texto ?? m.ano}</p>
                <p className="font-bold">{m.titulo}</p>
                {m.foto_url && <Image src={m.foto_url} alt="" width={640} height={400} className="my-2 h-auto w-full max-w-md rounded-xl object-cover" />}
                <Markdown texto={m.texto} />
                {m.fonte && <p className="text-xs text-apagado">Fonte: {m.fonte}</p>}
              </li>
            ))}
          </ol>
        )}
        {fontes.length > 0 && (
          <div className="mt-10 rounded-2xl bg-suave p-4 text-sm">
            <p className="font-bold">Fontes</p>
            <ul className="mt-1 space-y-1">
              {fontes.map((f) => (
                <li key={f.url}>
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline">
                    {f.titulo}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <nav className="mt-12 flex justify-between gap-4 border-t border-linha pt-6 font-semibold">
          {i > 0 ? <Link href={`/igreja/historia/${NIVEIS[i - 1]}`}>← {NIVEIS[i - 1]}</Link> : <span />}
          {i < NIVEIS.length - 1 && <Link href={`/igreja/historia/${NIVEIS[i + 1]}`}>{NIVEIS[i + 1]} →</Link>}
        </nav>
      </Container>
    </>
  );
}
