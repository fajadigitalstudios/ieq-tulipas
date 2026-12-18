"use client";

import ArcoIris from "./arco-iris";
import EstrelasAbraao from "./estrelas-abraao";
import HarpaDavi from "./harpa-davi";
import Labirinto from "./labirinto-pastor";
import MemoriaArca from "./memoria-arca";
import OvelhaPerdida from "./ovelha-perdida";
import PaesPeixes from "./paes-peixes";
import QualDiferente from "./qual-diferente";
import QuebraCabeca from "./quebra-cabeca";
import Pintar from "./pintar";
import Sombras from "./sombras";
import Vestir from "./vestir";

const JOGOS: Record<string, () => React.ReactNode> = {
  pintar: Pintar,
  vestir: Vestir,
  "cores-do-arco-iris": ArcoIris,
  "ovelha-perdida": OvelhaPerdida,
  "memoria-da-arca": MemoriaArca,
  "qual-e-a-sombra": Sombras,
  "estrelas-de-abraao": EstrelasAbraao,
  "paes-e-peixes": PaesPeixes,
  "qual-e-o-diferente": QualDiferente,
  "harpa-de-davi": HarpaDavi,
  "caminho-para-casa": Labirinto,
  "quebra-cabeca-da-arca": QuebraCabeca,
};

export function JogoKids({ slug }: { slug: string }) {
  const Jogo = JOGOS[slug];
  return Jogo ? <Jogo /> : null;
}
