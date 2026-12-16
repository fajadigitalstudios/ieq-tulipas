/**
 * Diminui uma foto no próprio aparelho antes de enviar: no máximo `lado` pixels
 * no lado maior, em WebP. Uma foto de celular de 4–6 MB vira ~150–300 KB.
 * Se o navegador não conseguir, devolve o arquivo original.
 */
export async function reduzirImagem(arquivo: File, lado = 1600, qualidade = 0.82): Promise<{ arquivo: File; largura: number; altura: number }> {
  try {
    const bitmap = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
    const escala = Math.min(1, lado / Math.max(bitmap.width, bitmap.height));
    const largura = Math.round(bitmap.width * escala);
    const altura = Math.round(bitmap.height * escala);
    const tela = document.createElement("canvas");
    tela.width = largura;
    tela.height = altura;
    const ctx = tela.getContext("2d");
    if (!ctx) throw new Error("sem canvas");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, largura, altura);
    bitmap.close();
    const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/webp", qualidade));
    // Safari antigo não gera WebP e devolve PNG: aí usa JPEG.
    const final = blob && blob.type === "image/webp" ? blob : await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/jpeg", qualidade));
    if (!final || final.size >= arquivo.size) return { arquivo, largura, altura };
    const ext = final.type === "image/webp" ? "webp" : "jpg";
    const nome = arquivo.name.replace(/\.[^.]+$/, "") + "." + ext;
    return { arquivo: new File([final], nome, { type: final.type }), largura, altura };
  } catch {
    return { arquivo, largura: 0, altura: 0 };
  }
}
