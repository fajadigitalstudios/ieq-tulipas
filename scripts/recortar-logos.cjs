/* eslint-disable @typescript-eslint/no-require-imports */
// Remove a margem vazia das imagens em public/marca. Uso: node scripts/recortar-logos.cjs
const sharp = require("sharp");
const fs = require("fs");
(async () => {
  for (const f of fs.readdirSync("public/marca")) {
    const p = "public/marca/" + f;
    const buf = fs.readFileSync(p);
    const meta = await sharp(buf).metadata();
    // fundo: transparente ou branco/preto sólido; trim remove a borda igual ao canto
    const out = await sharp(buf).trim({ threshold: 20 }).toBuffer({ resolveWithObject: true });
    const ext = f.endsWith(".png") ? "png" : "webp";
    await sharp(out.data).extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 0, g: 0, b: 0, alpha: 0 } })[ext]({ quality: 92 }).toFile(p + ".tmp");
    fs.renameSync(p + ".tmp", p);
    console.log(f, meta.width + "x" + meta.height, "alpha:" + meta.hasAlpha, "->", out.info.width + "x" + out.info.height);
  }
})();
