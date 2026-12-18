import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { configuracao, type ConfigIgreja } from "@/lib/dados";
import { Icone, type NomeIcone } from "@/components/icone";
import { EmailContexto, WhatsContexto } from "@/components/whats-contexto";
import { FaleConosco } from "@/components/fale-conosco";
import { AREAS_COMUNIDADE } from "@/lib/cursos-comunidade";

const colunas = [
  { titulo: "Igreja", links: [["/igreja/pastores", "Pastores"], ["/igreja/historia", "Nossa história"], ["/igreja/doutrina", "O que cremos"], ["/igreja/grupos", "Grupos"], ["/igreja/contribua", "Contribua"]] },
  { titulo: "Participe", links: [["/sou-novo", "Sou novo aqui"], ["/agenda", "Agenda"], ["/oracoes", "Pedidos de oração"], ["/testemunhos", "Testemunhos"], ["/fotos", "Fotos e vídeos"], ["/contato", "Contato"]] },
  { titulo: "Conteúdo", links: [["/assistir", "Mensagens"], ["/assistir/louvores", "Louvores"], ["/assistir/cifras", "Letras e cifras"], ["/estudar/trilhas", "Trilhas de cursos"], ["/estudar/biblia", "Bíblia"], ["/kids", "Área Kids"]] },
  { titulo: "Comunidade", links: [...AREAS_COMUNIDADE.map((a) => [`/estudar/trilhas/cidadania/${a.id}`, a.titulo]), ["/igreja/empresarios", "Guia de empresários"]] },
];

export async function Rodape() {
  const { valor: cfg } = await configuracao<ConfigIgreja>("igreja");
  const redes = ([
    cfg?.instagram && ([cfg.instagram, "instagram", "Instagram"] as const),
    cfg?.youtube && ([cfg.youtube, "youtube", "YouTube"] as const),
    cfg?.mapa_url && ([cfg.mapa_url, "bussola", "Como chegar"] as const),
  ] as (readonly [string, string, string] | null | undefined | "")[]).filter((r): r is readonly [string, string, string] => !!r);

  return (
    <>
    {cfg?.whatsapp && <FaleConosco numero={cfg.whatsapp} padrao={cfg.whatsapp_mensagem} />}
    <footer className="mt-10 bg-texto pb-24 text-fundo md:pb-10">
      <div className="faixa-quadrantes h-1" />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-5 py-10 sm:py-12 md:grid-cols-5">
        <div className="col-span-2 flex items-center gap-4 md:col-span-1 md:block">
          <Image src={igreja.marca.oficialBranco} alt={igreja.nome} width={1000} height={383} className="h-14 w-auto shrink-0 md:h-16" />
          <div>
            <p className="text-sm text-zinc-400 md:mt-4">{cfg?.endereco ?? igreja.cidade}</p>
            {(!!redes.length || cfg?.whatsapp || cfg?.email) && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {cfg?.whatsapp && (
                  <li>
                    <WhatsContexto numero={cfg.whatsapp} padrao={cfg.whatsapp_mensagem} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-sm font-semibold hover:bg-white/20">
                      <Icone nome="whatsapp" className="h-4 w-4 text-amarelo" /> WhatsApp
                    </WhatsContexto>
                  </li>
                )}
                {cfg?.email && (
                  <li>
                    <EmailContexto email={cfg.email} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-sm font-semibold hover:bg-white/20">
                      <Icone nome="envelope" className="h-4 w-4 text-amarelo" /> E-mail
                    </EmailContexto>
                  </li>
                )}
                {redes.map(([href, icone, rotulo]) => (
                  <li key={rotulo}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-sm font-semibold hover:bg-white/20">
                      <Icone nome={icone as NomeIcone} className="h-4 w-4 text-amarelo" /> {rotulo}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {colunas.map((c, i) => (
          <div key={c.titulo} className={i >= 2 ? "col-span-2 md:col-span-1" : ""}>
            <p className="font-titulo text-2xl tracking-wide text-amarelo">{c.titulo}</p>
            <ul className={`mt-2 text-sm text-zinc-300 ${i >= 2 ? "grid grid-cols-2 gap-x-6 md:block" : ""}`}>
              {c.links.map(([href, rotulo]) => (
                <li key={href}>
                  {href.includes("#") ? (
                    // Link comum: o navegador abre a página já na área certa
                    <a href={href} className="block py-1.5 hover:text-fundo">
                      {rotulo}
                    </a>
                  ) : (
                    <Link href={href} className="block py-1.5 hover:text-fundo">
                      {rotulo}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-6xl border-t border-zinc-800 px-5 pt-6 text-xs leading-relaxed text-zinc-500">
        © {new Date().getFullYear()} <span className="notranslate" translate="no">{igreja.nome}</span>. Feito com Tessalônica.
        <span className="mt-2 flex gap-4 sm:mt-0 sm:inline-flex sm:pl-2">
          <Link href="/privacidade" className="underline underline-offset-2 hover:text-fundo">
            Privacidade
          </Link>
          <Link href="/termos" className="underline underline-offset-2 hover:text-fundo">
            Termos de uso
          </Link>
        </span>
      </div>
    </footer>
    </>
  );
}
