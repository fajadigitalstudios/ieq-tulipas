import { igreja } from "@/config/igreja";

/** Põe o logotipo oficial, inteiro e centralizado, no rodapé branco de um desenho que a criança vai baixar. */
export async function porLogo(tela: HTMLCanvasElement, y: number, altura = 90) {
  const x = tela.getContext("2d")!;
  x.fillStyle = "#fff";
  x.fillRect(0, y, tela.width, tela.height - y);
  const im = new Image();
  im.src = igreja.marca.oficial;
  // Sem internet o desenho sai sem o logo, mas a criança não perde o que fez
  if (!(await im.decode().then(() => true, () => false))) return;
  const largura = (altura * im.width) / im.height;
  x.drawImage(im, (tela.width - largura) / 2, y + (tela.height - y - altura) / 2, largura, altura);
}
