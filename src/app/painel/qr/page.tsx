import { usuarioAtual } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import QRCode from "qrcode";
import { siteUrl } from "@/lib/dados";
import { TopoPainel } from "@/components/painel/topo";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "QR Code" };

const destinos = [
  ["/hoje", "Hoje (culto)"],
  ["/visitante", "Cartão do visitante"],
  ["/sou-novo", "Sou novo aqui"],
  ["/oracoes", "Pedido de oração"],
  ["/igreja/contribua", "Contribua"],
];

export default async function Qr({ searchParams }: PageProps<"/painel/qr">) {
  const u = await usuarioAtual();
  if (!u || !(u.eEditor)) redirect("/painel?sem_permissao=1");
  const { p } = await searchParams;
  const caminho = destinos.find(([c]) => c === p)?.[0] ?? "/hoje";
  const url = `${siteUrl()}${caminho}`;
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
  const png = await QRCode.toDataURL(url, { width: 1200, margin: 2 });

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo="QR Code" resumo="O endereço é fixo: imprima uma vez e troque o conteúdo da página pelo painel." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="amarelo" icone="celular" />
      <div className="mt-6 flex flex-wrap gap-2">
        {destinos.map(([c, r]) => (
          <a key={c} href={`?p=${c}`} className={`rounded-full border px-4 py-2 text-sm font-semibold ${c === caminho ? "border-texto bg-texto text-fundo" : "border-linha"}`}>
            {r}
          </a>
        ))}
      </div>
      <div className="mt-8 grid items-start gap-8 sm:grid-cols-[320px_1fr]">
        <div className="rounded-3xl border border-linha bg-fundo p-6" dangerouslySetInnerHTML={{ __html: svg }} />
        <div>
          <p className="font-mono text-sm break-all">{url}</p>
          <a href={png} download={`qr${caminho.replace(/\//g, "-")}.png`} className="mt-4 inline-flex min-h-12 items-center rounded-full bg-texto px-6 font-semibold text-fundo">
            Baixar PNG para impressão
          </a>
          {url.includes("localhost") && <p className="mt-4 text-sm font-semibold">Atenção: este QR aponta para o endereço de teste. Defina NEXT_PUBLIC_SITE_URL com o domínio oficial antes de imprimir.</p>}
        </div>
      </div>
    </Container>
  );
}
