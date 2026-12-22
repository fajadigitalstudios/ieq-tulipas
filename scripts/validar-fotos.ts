// npx --no-install tsx scripts/validar-fotos.ts
import assert from "node:assert/strict";
import type { AlbumFeed } from "../src/lib/fotos";
import { postsDasFotos } from "../src/lib/posts-fotos";

const album = (slug: string, envios: (string | null)[], extra: Partial<AlbumFeed> = {}): AlbumFeed => ({ slug, titulo: slug, data: null, descricao: null, capa: null, albumUrl: null, video: null, origem: "site", demo: false, fotos: envios.map((envio, i) => ({ id: `${slug}${i}`, url: "", largura: null, altura: null, legenda: null, envio })), ...extra });
const p = postsDasFotos([
  album("domingo", [...Array(12).fill("2026-12-27T15:00:00Z"), "2026-12-20T15:00:00Z"]),
  album("sexta", ["2026-12-26T02:30:00Z"]), // ainda é dia 25 no Brasil
  album("antigo", [null], { data: "2026-01-10" }),
  album("so-video", [], { data: "2026-12-26", video: "x" }),
  album("vazio", []),
]);
assert.deepEqual(p.map((x) => [x.album.slug, x.dia, x.fotos.length, x.inicio]), [["domingo", "2026-12-27", 10, 0], ["domingo", "2026-12-27", 2, 10], ["so-video", "2026-12-26", 0, 0], ["sexta", "2026-12-25", 1, 0], ["domingo", "2026-12-20", 1, 12], ["antigo", "2026-01-10", 1, 0]]);
// O exemplo combinado: batismo, depois crianças, depois só as 5 novas do batismo
const ex = postsDasFotos([album("batismo", [...Array(5).fill("2027-01-03T15:00:00Z"), ...Array(10).fill("2027-01-01T15:00:00Z")]), album("criancas", Array(10).fill("2027-01-02T15:00:00Z"))]);
assert.deepEqual(ex.map((x) => [x.album.slug, x.fotos.length]), [["batismo", 5], ["criancas", 10], ["batismo", 10]]);
console.log("fotos ok");
