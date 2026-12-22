import Link from "@/components/link";
import { igreja } from "@/config/igreja";
import type { ConfigIgreja } from "@/lib/dados";

const LINK = "font-semibold underline underline-offset-2";

/** Dúvidas de quem procura a igreja, em texto que o Google e as IAs também leem. */
export function PerguntasIgreja({ cfg, grade }: { cfg: ConfigIgreja | null; grade: { dia: string; horas: string[] }[] }) {
  const perguntas = [
    ["Onde fica a IEQ Tulipas?", <>Na {cfg?.endereco ?? "região do Jardim das Tulipas"}, em {igreja.cidade}. {cfg?.mapa_url && <a href={cfg.mapa_url} target="_blank" rel="noopener noreferrer" className={LINK}>Abrir no mapa</a>}</>],
    ["Que dias tem culto na Quadrangular Tulipas?", <>{grade.map((g) => `${g.dia}: ${g.horas.join(" e ")}`).join(". ")}{grade.length ? ". " : ""}<Link href="/agenda" className={LINK}>Confira a agenda antes de vir</Link></>],
    ["IEQ Tulipas e Igreja do Evangelho Quadrangular Tulipas são a mesma igreja?", <>Sim. IEQ é a sigla de Igreja do Evangelho Quadrangular. Muita gente também chama de Quadrangular Tulipas ou Igreja Quadrangular do Jardim das Tulipas.</>],
    ["Quem são os pastores?", <>{igreja.pastor.casal}. <Link href="/igreja/pastores" className={LINK}>Conhecer os pastores</Link></>],
    ["Tem grupo para a minha idade?", <>Tem grupos de crianças, juniores, adolescentes, jovens, homens, mulheres e casais. <Link href="/igreja/grupos" className={LINK}>Ver os grupos</Link></>],
    ["Os cursos do site são pagos?", <>Não. Todos são grátis: vida com Jesus, ministérios, empreendedorismo e cidadania. <Link href="/estudar/trilhas" className={LINK}>Ver os cursos</Link></>],
    ["Tenho um negócio no bairro. Posso aparecer no site?", <>Pode. Cadastre no guia de empresários e a igreja publica depois de conferir. <Link href="/igreja/empresarios" className={LINK}>Ver o guia</Link></>],
  ] as const;
  return (
    <section className="mt-10">
      <h2 className="mb-2 font-titulo text-3xl tracking-wide">Perguntas frequentes</h2>
      <dl className="divide-y divide-linha">
        {perguntas.map(([p, r]) => (
          <div key={p} className="py-4">
            <dt className="font-bold">{p}</dt>
            <dd className="mt-1">{r}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
