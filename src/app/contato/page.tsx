import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";
import { Botao } from "@/components/ui";
import { configuracao, linkWhatsapp, type ConfigIgreja } from "@/lib/dados";
import { igreja } from "@/config/igreja";

export const metadata: Metadata = { title: "Contato" };

export default async function Contato() {
  const { valor: cfg } = await configuracao<ConfigIgreja>("igreja");
  const whats = linkWhatsapp(cfg?.whatsapp, cfg?.whatsapp_mensagem);
  const linhas: [string, string | null | undefined][] = [
    ["Endereço", cfg?.endereco ?? "A confirmar com a igreja"],
    ["Cidade", cfg?.cidade ?? igreja.cidade],
    ["E-mail", cfg?.email],
  ];
  return (
    <PaginaCms slug="contato">
      <dl className="mt-6 divide-y divide-linha rounded-2xl border border-linha">
        {linhas
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 p-4">
              <dt className="font-semibold">{k}</dt>
              <dd className="text-right text-apagado">{v}</dd>
            </div>
          ))}
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        {cfg?.mapa_url && <Botao href={cfg.mapa_url} externo>Como chegar</Botao>}
        {whats && <Botao href={whats} externo variante="contorno">WhatsApp</Botao>}
        {cfg?.instagram && <Botao href={cfg.instagram} externo variante="contorno">Instagram</Botao>}
        {cfg?.email && <Botao href={`mailto:${cfg.email}`} externo variante="contorno">E-mail</Botao>}
      </div>
    </PaginaCms>
  );
}
