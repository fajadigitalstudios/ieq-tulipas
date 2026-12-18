/** Lê o texto que está dentro das artes, no próprio aparelho (nada é enviado para fora). Chama `aoLer` a cada imagem; devolver true encerra. */
export async function lerArtes(enderecos: string[], aoLer: (texto: string) => boolean) {
  const { createWorker, PSM } = await import("tesseract.js");
  const base = `${location.origin}/ocr`;
  const leitor = await createWorker("por", 1, { workerPath: `${base}/worker.min.js`, corePath: `${base}/tesseract-core-simd-lstm.wasm.js`, langPath: base, gzip: true });
  try {
    await leitor.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    for (const e of enderecos) {
      const r = await fetch(e);
      if (!r.ok) continue;
      const bitmap = await createImageBitmap(await r.blob());
      const escala = 1600 / bitmap.width;
      const tela = document.createElement("canvas");
      tela.width = 1600;
      tela.height = Math.round(bitmap.height * escala);
      const ctx = tela.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(bitmap, 0, 0, tela.width, tela.height);
      bitmap.close();
      const { data } = await leitor.recognize(tela);
      if (aoLer(data.text)) return;
    }
  } finally {
    await leitor.terminate();
  }
}
