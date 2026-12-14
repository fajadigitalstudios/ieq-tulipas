import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { alterarPapel } from "@/lib/acoes/pessoas";
import { Container, Subtitulo, Vazio, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";

export const metadata: Metadata = { title: "Pessoas e papéis" };

const papeis = [
  ["admin", "Admin", "Tudo, inclusive papéis e Pix"],
  ["editor", "Editor", "Edita o conteúdo do site"],
  ["moderador", "Moderador", "Aprova orações e testemunhos"],
  ["instrutor", "Instrutor", "Turmas e quizzes"],
  ["lider", "Líder", "Grupos"],
] as const;

export default async function Pessoas({ searchParams }: PageProps<"/painel/pessoas">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u?.eAdmin) redirect("/painel?sem_permissao=1");
  const q = typeof sp.q === "string" ? sp.q : "";
  const supabase = await criarClienteServidor();
  const { data: pessoas } = await supabase.rpc("buscar_pessoas", { p_busca: q });

  return (
    <Container className="py-10">
      <Subtitulo>Pessoas e papéis</Subtitulo>
      <p className="mt-1 text-apagado">Contas novas não têm papel nenhum. Dê só o necessário. Toda mudança fica no histórico.</p>
      <ul className="mt-3 grid gap-1 text-sm text-apagado sm:grid-cols-2">
        {papeis.map(([, r, d]) => (
          <li key={r}><strong className="text-texto">{r}:</strong> {d}</li>
        ))}
      </ul>
      <div className="mt-4 space-y-2">
        {sp.ok && <Aviso tipo="ok">Papel atualizado.</Aviso>}
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      </div>
      <form className="mt-6 max-w-sm">
        <input name="q" defaultValue={q} placeholder="Buscar por nome ou e-mail" aria-label="Buscar pessoa" className={campo} />
      </form>
      <div className="mt-6 space-y-3">
        {!pessoas?.length && <Vazio>Ninguém encontrado.</Vazio>}
        {pessoas?.map((p) => (
          <div key={p.id} className="rounded-2xl border border-linha p-4">
            <p className="font-semibold">
              {p.nome || p.apelido || "(sem nome)"} {p.id === u.id && <span className="text-sm text-apagado">(você)</span>}
            </p>
            <p className="text-sm text-apagado">{p.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {papeis.map(([papel, rotulo]) => {
                const tem = p.papeis?.includes(papel);
                return (
                  <form key={papel} action={alterarPapel}>
                    <input type="hidden" name="alvo" value={p.id} />
                    <input type="hidden" name="papel" value={papel} />
                    <input type="hidden" name="conceder" value={tem ? "0" : "1"} />
                    <input type="hidden" name="q" value={q} />
                    <button aria-pressed={tem} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${tem ? "border-texto bg-texto text-fundo" : "border-linha text-apagado"}`}>
                      {tem ? "✓ " : "+ "}
                      {rotulo}
                    </button>
                  </form>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
