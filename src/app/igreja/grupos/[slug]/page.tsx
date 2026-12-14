import { notFound } from "next/navigation";
import Image from "next/image";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { demonstrarInteresse } from "@/lib/acoes/participacao";
import { AvisoDemo, Botao, Container, TopoPagina, botaoForm, campo } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { Aviso } from "@/components/aviso";
import { diasSemana } from "@/config/igreja";

export async function generateMetadata({ params }: PageProps<"/igreja/grupos/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("grupos").select("nome, proposito").eq("slug", slug).maybeSingle();
  return { title: data?.nome ?? "Grupo", description: data?.proposito ?? undefined };
}

export default async function Grupo({ params, searchParams }: PageProps<"/igreja/grupos/[slug]">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const supabase = await criarClienteServidor();
  const { data: g } = await supabase.from("grupos").select("*").eq("slug", slug).maybeSingle();
  if (!g) notFound();
  const [{ data: lideres }, usuario] = await Promise.all([
    supabase.from("grupo_lideres").select("nome, funcao, foto_url").eq("grupo_id", g.id).eq("autorizado", true).order("ordem"),
    usuarioAtual(),
  ]);

  return (
    <>
      <AvisoDemo mostrar={g.demo} />
      <TopoPagina titulo={g.nome} resumo={g.proposito} voltar={{ href: "/igreja/grupos", rotulo: "Grupos" }} />
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_360px]">
        <div>
          {(g.dia_semana != null || g.local) && (
            <p className="mb-4 font-semibold">
              {g.dia_semana != null && diasSemana[g.dia_semana]} {g.horario} {g.local && `· ${g.local}`}
            </p>
          )}
          <Markdown texto={g.historia} />
          {!!g.atividades?.length && (
            <>
              <h2 className="mt-8 font-titulo text-3xl tracking-wide">O que fazemos</h2>
              <ul className="mt-2 list-disc pl-5">
                {g.atividades.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </>
          )}
          {!!lideres?.length && (
            <>
              <h2 className="mt-8 font-titulo text-3xl tracking-wide">Liderança</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {lideres.map((l) => (
                  <li key={l.nome} className="flex items-center gap-3 rounded-2xl border border-linha p-3">
                    {l.foto_url && <Image src={l.foto_url} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />}
                    <span>
                      <strong>{l.nome}</strong>
                      {l.funcao && <span className="block text-sm text-apagado">{l.funcao}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside id="participar" className="h-fit scroll-mt-24 rounded-3xl bg-suave p-6">
          <h2 className="font-titulo text-3xl tracking-wide">Quero participar</h2>
          {sp.ok && <Aviso tipo="ok">Recebemos! A liderança vai falar com você.</Aviso>}
          {sp.erro && <Aviso tipo="erro">Não foi possível enviar. Tente de novo.</Aviso>}
          {usuario ? (
            <form action={demonstrarInteresse} className="mt-4 space-y-3">
              <input type="hidden" name="grupo_id" value={g.id} />
              <input type="hidden" name="slug" value={g.slug} />
              <label className="block text-sm font-semibold">
                Como falar com você? (WhatsApp ou e-mail)
                <input name="contato" className={`${campo} mt-1`} maxLength={200} />
              </label>
              <label className="block text-sm font-semibold">
                Mensagem (opcional)
                <textarea name="mensagem" rows={3} className={`${campo} mt-1`} maxLength={1000} />
              </label>
              <button className={`${botaoForm} w-full`}>Enviar</button>
            </form>
          ) : (
            <div className="mt-4">
              <p className="mb-3 text-apagado">Entre na sua conta para avisar a liderança.</p>
              <Botao href={`/entrar?voltar=/igreja/grupos/${g.slug}`}>Entrar</Botao>
            </div>
          )}
        </aside>
      </Container>
    </>
  );
}
