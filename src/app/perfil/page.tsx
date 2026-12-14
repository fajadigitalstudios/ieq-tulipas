import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { sair, salvarPerfil } from "@/lib/acoes/conta";
import { Cartao, Container, Grade, Selo, TopoPagina, botaoForm, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { dataLonga, hora } from "@/lib/tempo";

export const metadata: Metadata = { title: "Meu perfil" };

export default async function Perfil({ searchParams }: PageProps<"/perfil">) {
  const sp = await searchParams;
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/perfil");

  const supabase = await criarClienteServidor();
  const { data: inscricoes } = await supabase
    .from("inscricoes")
    .select("id, status, eventos(slug, titulo, inicio), turmas(nome, inicio, cursos(slug, titulo))")
    .eq("user_id", usuario.id)
    .neq("status", "cancelada")
    .order("criado_em", { ascending: false })
    .limit(10);

  return (
    <>
      <TopoPagina titulo={`Olá, ${usuario.perfil?.apelido || usuario.perfil?.nome?.split(" ")[0] || "bem-vindo"}`} resumo={usuario.email}>
        {usuario.eEquipe && (
          <div className="mt-3 flex flex-wrap gap-2">
            {usuario.papeis.map((p) => (
              <Selo key={p} cor="azul">{p}</Selo>
            ))}
          </div>
        )}
      </TopoPagina>
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          {sp.senha && <Aviso tipo="ok">Senha alterada.</Aviso>}
          <Grade colunas={2}>
            <Cartao href="/perfil/cursos" rotulo="Faculdade" titulo="Meus cursos" texto="Progresso e matrículas." />
            <Cartao href="/estudar/meus-documentos" rotulo="Particular" titulo="Devocionais e esboços" />
            <Cartao href="/estudar/planos" rotulo="Leitura" titulo="Planos de leitura" />
            {usuario.eEquipe && <Cartao href="/painel" rotulo="Equipe" titulo="Painel" texto="Moderação, conteúdo e QR Code." />}
          </Grade>

          <section>
            <h2 className="mb-3 font-titulo text-3xl tracking-wide">Minhas inscrições</h2>
            {!inscricoes?.length ? (
              <p className="text-apagado">
                Nenhuma inscrição. <Link href="/agenda" className="underline">Ver agenda</Link>
              </p>
            ) : (
              <ul className="divide-y divide-linha rounded-2xl border border-linha">
                {inscricoes.map((i) => {
                  const ev = i.eventos;
                  const tu = i.turmas;
                  return (
                    <li key={i.id} className="flex items-center justify-between gap-3 p-4">
                      <span>
                        {ev ? (
                          <Link href={`/agenda/${ev.slug}`} className="font-semibold underline-offset-4 hover:underline">{ev.titulo}</Link>
                        ) : (
                          <Link href={`/estudar/faculdade/${tu?.cursos?.slug}`} className="font-semibold underline-offset-4 hover:underline">{tu?.cursos?.titulo} — {tu?.nome}</Link>
                        )}
                        {(ev?.inicio || tu?.inicio) && <span className="block text-sm first-letter:uppercase text-apagado">{dataLonga((ev?.inicio ?? tu?.inicio)!)} · {hora((ev?.inicio ?? tu?.inicio)!)}</span>}
                      </span>
                      <Selo cor={i.status === "confirmada" ? "verde" : "amarelo"}>{i.status === "confirmada" ? "Confirmada" : "Lista de espera"}</Selo>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="h-fit space-y-6 rounded-3xl bg-suave p-6">
          <h2 className="font-titulo text-3xl tracking-wide">Meus dados</h2>
          {sp.salvo && <Aviso tipo="ok">Dados salvos.</Aviso>}
          <form action={salvarPerfil} className="space-y-3">
            <label className="block text-sm font-semibold">
              Nome
              <input name="nome" defaultValue={usuario.perfil?.nome ?? ""} maxLength={120} className={`${campo} mt-1`} />
            </label>
            <label className="block text-sm font-semibold">
              Apelido (aparece em rankings e pedidos)
              <input name="apelido" defaultValue={usuario.perfil?.apelido ?? ""} maxLength={40} className={`${campo} mt-1`} />
            </label>
            <button className={`${botaoForm} w-full`}>Salvar</button>
          </form>
          <div className="flex flex-col gap-2 border-t border-linha pt-4 text-sm">
            <Link href="/redefinir-senha" className="underline underline-offset-4">Trocar senha</Link>
            <form action={sair}>
              <button className="font-semibold underline underline-offset-4">Sair da conta</button>
            </form>
          </div>
        </aside>
      </Container>
    </>
  );
}
