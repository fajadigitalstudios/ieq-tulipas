import { responderConversa } from "@/lib/acoes/conversas";
import { botaoForm, campo } from "@/components/ui";
import { quandoConversa } from "@/lib/conversas";

type Msg = { id: string; texto: string; da_igreja: boolean; criado_em: string };

/** Fio da conversa privada. Fica fora da tradução automática (é confidencial). */
export function FioConversa({ conversa, mensagens, ladoIgreja, encerrada }: { conversa: string; mensagens: Msg[]; ladoIgreja: boolean; encerrada: boolean }) {
  return (
    <div className="notranslate" translate="no">
      <ol className="space-y-3">
        {mensagens.map((m) => {
          const meu = m.da_igreja === ladoIgreja;
          return (
            <li key={m.id} className={`flex ${meu ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-3xl px-4 py-3 ${meu ? "rounded-br-md bg-texto text-fundo" : "rounded-bl-md bg-suave"}`}>
                <p className="text-[11px] font-bold uppercase tracking-widest opacity-60">{m.da_igreja ? "Igreja" : ladoIgreja ? "Pessoa" : "Você"}</p>
                <p className="mt-0.5 whitespace-pre-wrap break-words">{m.texto}</p>
                <p className="mt-1 text-right text-[11px] opacity-60">{quandoConversa(m.criado_em)}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {encerrada && !ladoIgreja ? (
        <p className="mt-6 rounded-2xl bg-suave p-4 text-sm text-apagado">Esta conversa foi encerrada pela igreja. Se precisar, abra uma nova.</p>
      ) : (
        <form action={responderConversa} className="mt-6 space-y-2">
          <input type="hidden" name="conversa" value={conversa} />
          <input type="hidden" name="da_igreja" value={ladoIgreja ? "1" : "0"} />
          <label htmlFor="resposta" className="text-sm font-semibold">
            {ladoIgreja ? "Responder em nome da igreja" : "Escrever"}
          </label>
          <textarea id="resposta" name="texto" required rows={4} maxLength={4000} className={campo} />
          <button className={`${botaoForm} w-full sm:w-auto`}>Enviar</button>
        </form>
      )}
    </div>
  );
}
