/** Crédito do canal do YouTube, com atalhos para curtir o vídeo e se inscrever. */
export function CreditoCanal({ canal, canalUrl, videoId }: { canal: string | null; canalUrl: string | null; videoId?: string }) {
  if (!canal) return null;
  const link = "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold";
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-linha p-4">
      <p className="text-sm">
        <span className="text-apagado">Conteúdo e créditos: </span>
        {canalUrl ? (
          <a href={canalUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">
            {canal}
          </a>
        ) : (
          <strong>{canal}</strong>
        )}{" "}
        <span className="text-apagado">no YouTube</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {videoId && (
          <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer" className={`${link} border border-linha`}>
            👍 Curtir no YouTube
          </a>
        )}
        {canalUrl && (
          <a href={`${canalUrl}?sub_confirmation=1`} target="_blank" rel="noopener noreferrer" className={`${link} bg-red-600 text-white`}>
            ▶ Inscrever-se no canal
          </a>
        )}
      </div>
    </div>
  );
}
