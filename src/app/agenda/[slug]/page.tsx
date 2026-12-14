import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { inscrever, cancelarInscricao } from "@/lib/acoes/participacao";
import { AvisoDemo, Botao, Container, Selo, TopoPagina, botaoForm } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { Aviso } from "@/components/aviso";
import { BotaoCompartilhar } from "@/components/compartilhar";
import { dataLonga, estadoEvento, hora, rotuloEstado } from "@/lib/tempo";

export async function generateMetadata({ params }: PageProps<"/agenda/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("eventos").select("titulo").eq("slug", slug).maybeSingle();
  return { title: data?.titulo ?? "Evento" };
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
  const minha = usuario
    ? (await supabase.from("inscricoes").select("id, status").eq("evento_id", e.id).eq("user_id", usuario.id).neq("status", "cancelada").maybeSingle()).data
    : null;

  const est = estadoEvento(e);
  const voltar = `/agenda/${e.slug}`;
  const msg = typeof sp.inscricao === "string" ? msgInscricao[sp.inscricao] : null;

  return (
    <>
      <AvisoDemo mostrar={e.demo} />
      <TopoPagina titulo={e.titulo} voltar={{ href: "/agenda", rotulo: "Agenda" }}>
        <p className="mt-3 text-lg font-semibold first-letter:uppercase">
          {dataLonga(e.inicio)} · {hora(e.inicio)}
          {e.fim && ` às ${hora(e.fim)}`}
        </p>
        {e.local && <p className="text-apagado">{e.local}</p>}
        <div className="mt-3">
          <Selo cor={est === "ao_vivo" ? "vermelho" : est === "disponivel" ? "verde" : "zinc"}>{rotuloEstado[est]}</Selo>
        </div>
      </TopoPagina>
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
        <div>
          <Markdown texto={e.descricao} />
          <div className="mt-6 flex flex-wrap gap-3">
            {est === "ao_vivo" && e.ao_vivo_url && <Botao href={e.ao_vivo_url} externo>Assistir ao vivo</Botao>}
            {est === "disponivel" && e.gravacao_url && <Botao href={e.gravacao_url} externo>Assistir gravação</Botao>}
            {e.link_online && <Botao href={e.link_online} externo variante="contorno">Link online</Botao>}
            <BotaoCompartilhar titulo={e.titulo} caminho={voltar} />
          </div>
        </div>

        {e.vagas != null && (
          <aside className="h-fit rounded-3xl bg-suave p-6">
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
