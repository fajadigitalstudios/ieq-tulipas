import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, EmConstrucao, Selo, TopoPagina } from "@/components/ui";

export const metadata: Metadata = { title: "Bíblia" };

const statusLicenca: Record<string, [string, "verde" | "amarelo" | "zinc"]> = {
  verificada: ["Licença verificada", "verde"],
  pendente: ["Aguardando licença", "amarelo"],
  recusada: ["Indisponível", "zinc"],
};

export default async function Biblia() {
  const supabase = await criarClienteServidor();
  const { data: versoes } = await supabase.from("biblia_versoes").select("*").order("ordem");
  const ativas = (versoes ?? []).filter((v) => v.ativa);

  return (
    <>
      <TopoPagina titulo="Bíblia" resumo="Leia, marque favoritos e anote. Até 7 versões em português." voltar={{ href: "/estudar", rotulo: "Estudar" }} />
      <Container className="py-10">
        {!ativas.length && (
          <EmConstrucao
            etapa={2}
            titulo="Leitor da Bíblia"
            texto="As versões modernas (NVI, NVT, NAA, ARA...) exigem licença das editoras. O leitor é ligado assim que as licenças forem confirmadas."
          />
        )}
        <h2 className="mt-10 font-titulo text-3xl tracking-wide">Versões</h2>
        <ul className="mt-3 divide-y divide-linha rounded-2xl border border-linha">
          {versoes?.map((v) => {
            const [rotulo, cor] = statusLicenca[v.licenca_status] ?? [v.licenca_status, "zinc"];
            return (
              <li key={v.sigla} className="flex items-center justify-between gap-4 p-4">
                <span>
                  <strong>{v.sigla}</strong> <span className="text-apagado">— {v.nome}</span>
                </span>
                <Selo cor={cor}>{rotulo}</Selo>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
