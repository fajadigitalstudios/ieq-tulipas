import type { Metadata } from "next";
import { CartaoCelula } from "@/components/cartao-celula";
import { Icone } from "@/components/icone";
import { Botao, Container, FOLHA, TopoPagina } from "@/components/ui";
import { usuarioAtual } from "@/lib/auth";
import { celulasNoAr } from "@/lib/celulas";

export const metadata: Metadata = { title: "Células em Jundiaí: a igreja nas casas", description: "Encontros pequenos nas casas, durante a semana, com a IEQ Tulipas em Jundiaí. Veja o dia, o horário e o bairro de cada célula e fale com o líder." };

const COMO = [
  ["pino", "Escolha a mais perto", "Cada célula mostra o dia, o horário e o bairro."],
  ["balao", "Fale com o líder", "A mensagem é privada e a resposta chega no site."],
  ["casa", "Receba o endereço", "Ele aparece para você depois que o líder confirmar, para proteger a casa de quem recebe."],
] as const;

export default async function Celulas() {
  const [celulas, u] = await Promise.all([celulasNoAr(), usuarioAtual()]);
  return (
    <>
      <TopoPagina titulo="Células" resumo="A igreja nas casas: poucas pessoas, conversa, Bíblia e oração durante a semana." icone="casa" voltar={{ href: "/igreja", rotulo: "Igreja" }} />
      <Container className="py-8 sm:py-12">
        {celulas.length ? (
          <>
            <h2 className="mb-4 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Quando e onde</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {celulas.map((c) => (
                <li key={c.id}>
                  <CartaoCelula c={c} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className={`bg-areia p-6 text-texto sm:p-10 ${FOLHA}`}>
            <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Os endereços chegam em breve</h2>
            <p className="mt-3 max-w-xl sm:text-lg">As células ainda não estão no site. Diga ao pastor que você quer participar ou receber uma na sua casa.</p>
            <Botao href="/contato/mensagens/nova?tipo=pastor" className="mt-5">
              Falar com o pastor
            </Botao>
          </div>
        )}
        {u?.eEditor && (
          <p className="mt-4">
            <Botao href="/painel/conteudo/grupos/novo?f=tipo:celula&voltar=/painel/grupos" variante="contorno">
              Cadastrar célula
            </Botao>
          </p>
        )}
        <h2 className="mb-4 mt-12 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Como participar</h2>
        <ol className="grid gap-5 sm:grid-cols-3 sm:gap-8">
          {COMO.map(([icone, titulo, texto]) => (
            <li key={titulo} className="flex gap-4 sm:flex-col">
              <Icone nome={icone} className="h-10 w-10 shrink-0" />
              <span>
                <strong className="block text-lg leading-snug">{titulo}</strong>
                {texto}
              </span>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
