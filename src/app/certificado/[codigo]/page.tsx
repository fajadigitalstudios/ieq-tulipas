import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { criarClienteServidor } from "@/lib/supabase/server";
import { dataLonga } from "@/lib/tempo";
import { BotaoImprimir } from "@/components/botao-imprimir";

export const metadata = { title: "Certificado", robots: { index: false } };

export default async function Certificado({ params }: PageProps<"/certificado/[codigo]">) {
  const { codigo } = await params;
  if (!/^[A-Z0-9]{6,20}$/i.test(codigo)) notFound();
  const supabase = await criarClienteServidor();
  const { data: c } = await supabase.rpc("verificar_certificado", { p_codigo: codigo }).maybeSingle();
  if (!c) notFound();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ieq-tulipas.vercel.app";
  const url = `${site}/certificado/${c.codigo}`;
  const qr = await QRCode.toDataURL(url, { margin: 0, width: 160 });
  const min = c.carga_horaria_min ?? 0;
  const horas = Math.round(min / 60);
  const carga = min < 60 ? `${min} minutos` : `${horas} ${horas === 1 ? "hora" : "horas"}`;

  return (
    <div className="certificado-pagina bg-suave px-4 py-10 print:bg-white print:p-0">
      <style>{`@media print { @page { size: A4 landscape; margin: 0 } body * { visibility: hidden } .certificado, .certificado * { visibility: visible } .certificado { position: fixed; inset: 0; margin: 0; border-radius: 0 } }`}</style>
      <div className="mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-sm text-apagado">Certificado verificado ✓ · código {c.codigo}</p>
        <BotaoImprimir />
      </div>
      <article className="certificado relative mx-auto aspect-[297/210] max-w-4xl overflow-hidden rounded-3xl bg-white p-[5%] text-center text-zinc-900 shadow-xl">
        <div className="absolute inset-[2.5%] rounded-2xl border-4 border-double border-amber-600/70" aria-hidden />
        <div className="relative flex h-full flex-col items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.4em] text-amber-700 sm:text-sm">IEQ Tulipas · Cursos livres</p>
            <h1 className="mt-2 font-titulo text-4xl tracking-wide sm:text-6xl">Certificado de Conclusão</h1>
          </div>
          <div>
            <p className="text-sm text-zinc-600 sm:text-base">Certificamos que</p>
            <p className="my-2 font-titulo text-3xl tracking-wide text-amber-800 sm:text-5xl">{c.nome}</p>
            <p className="mx-auto max-w-2xl text-sm text-zinc-700 sm:text-lg">
              concluiu o curso <strong>{c.curso}</strong>{min > 0 && `, com carga horária de ${carga},`} e foi aprovado(a) na prova final com nota {c.nota}%.
            </p>
            {c.fonte_nome && <p className="mt-2 text-xs text-zinc-500 sm:text-sm">Aulas em vídeo: {c.fonte_nome} (YouTube)</p>}
          </div>
          <div className="flex w-full items-end justify-between gap-4 text-left text-xs text-zinc-600 sm:text-sm">
            <div>
              <p>Emitido em {dataLonga(c.emitido_em)}</p>
              <p>Código: <strong>{c.codigo}</strong></p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-1 w-40 border-t border-zinc-400 sm:w-56" />
              <p>Igreja do Evangelho Quadrangular – Tulipas</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="QR Code para verificar este certificado" className="size-14 sm:size-20" />
          </div>
        </div>
      </article>
    </div>
  );
}
