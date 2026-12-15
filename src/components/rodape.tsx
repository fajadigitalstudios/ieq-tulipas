import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { configuracao, type ConfigIgreja } from "@/lib/dados";

const colunas = [
  { titulo: "Igreja", links: [["/igreja/pastores", "Pastores"], ["/igreja/historia", "Nossa história"], ["/igreja/doutrina", "O que cremos"], ["/igreja/grupos", "Grupos e ministérios"], ["/igreja/contribua", "Contribua"]] },
  { titulo: "Participe", links: [["/sou-novo", "Sou novo aqui"], ["/agenda", "Agenda"], ["/oracoes", "Pedidos de oração"], ["/testemunhos", "Testemunhos"], ["/contato", "Contato"]] },
  { titulo: "Conteúdo", links: [["/assistir", "Mensagens"], ["/assistir/louvores", "Louvores"], ["/estudar/faculdade", "Faculdade"], ["/estudar/biblia", "Bíblia"], ["/kids", "Área Kids"]] },
];

export async function Rodape() {
  const { valor: cfg } = await configuracao<ConfigIgreja>("igreja");
  return (
    <footer className="mt-16 bg-texto pb-24 text-fundo md:pb-10">
      <div className="faixa-quadrantes h-1" />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-4">
        <div>
          <Image src={igreja.marca.logoBranco} alt={igreja.nome} width={120} height={126} className="h-28 w-auto" />
          <p className="mt-4 text-sm text-zinc-400">{cfg?.endereco ?? igreja.cidade}</p>
          {cfg?.instagram && (
            <a href={cfg.instagram} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold underline underline-offset-4">
              Instagram
            </a>
          )}
        </div>
        {colunas.map((c) => (
          <div key={c.titulo}>
            <p className="font-titulo text-2xl tracking-wide">{c.titulo}</p>
            <ul className="mt-3 space-y-2 text-sm text-zinc-300">
              {c.links.map(([href, rotulo]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-fundo">
                    {rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-6xl border-t border-zinc-800 px-5 pt-6 text-xs text-zinc-500">
        © {new Date().getFullYear()} <span className="notranslate" translate="no">{igreja.nome}</span>. Feito com Tessalônica. ·{" "}
        <Link href="/privacidade" className="underline underline-offset-2 hover:text-fundo">Privacidade</Link> ·{" "}
        <Link href="/termos" className="underline underline-offset-2 hover:text-fundo">Termos de uso</Link>
      </div>
    </footer>
  );
}
