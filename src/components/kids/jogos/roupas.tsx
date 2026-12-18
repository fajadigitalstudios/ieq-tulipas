import type { ReactNode } from "react";

/** Roupas do jogo "Hora de se Vestir", desenhadas para a criança na grade 200×330. */
export type Lugar = "cima" | "baixo" | "pes" | "cabeca" | "extra" | "mao";
export type Peca = { id: string; nome: string; lugar: Lugar; cor: string; inteiro?: boolean; vista?: string; desenho: (cor: string) => ReactNode };

const L = { stroke: "#1f2937", strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const TRONCO = "M78 120Q100 112 122 120L126 208H74z";

/** Manga: um traço grosso por cima do braço, com contorno. */
function Mangas({ cor, longa = false, larg = 19 }: { cor: string; longa?: boolean; larg?: number }) {
  const d = longa ? "M80 130L57 188M120 130L143 188" : "M80 130L69 157M120 130L131 157";
  return (
    <>
      <path d={d} stroke="#1f2937" strokeWidth={larg + 5} strokeLinecap="round" fill="none" />
      <path d={d} stroke={cor} strokeWidth={larg} strokeLinecap="round" fill="none" />
    </>
  );
}
const Calca = ({ cor, ate = 292 }: { cor: string; ate?: number }) => <path d={`M75 196H125L123 ${ate}H103L100 222L97 ${ate}H77z`} fill={cor} {...L} />;
const Par = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="matrix(-1 0 0 1 200 0)">{children}</g>
  </>
);
const Bolinhas = ({ em }: { em: [number, number, number][] }) => (
  <>
    {em.map(([x, y, r]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity=".85" />
    ))}
  </>
);

export const PECAS: Peca[] = [
  // Parte de cima (e roupas inteiras)
  { id: "camiseta", nome: "Camiseta", lugar: "cima", cor: "#ef4444", desenho: (c) => (<><Mangas cor={c} /><path d={TRONCO} fill={c} {...L} /><path d="M90 118Q100 130 110 118" fill="none" {...L} /><path d="M100 172C86 160 90 146 100 154C110 146 114 160 100 172z" fill="#fff" /></>) },
  { id: "camisa", nome: "Camisa social", lugar: "cima", cor: "#bfdbfe", desenho: (c) => (<><Mangas cor={c} longa /><path d={TRONCO} fill={c} {...L} /><path d="M88 117L100 133L112 117L118 128L104 140L100 133L96 140L82 128z" fill="#fff" {...L} /><path d="M100 136V206" {...L} />{[152, 170, 188].map((y) => <circle key={y} cx={105} cy={y} r="2.2" fill="#1f2937" />)}</>) },
  { id: "vestido", nome: "Vestido", lugar: "cima", inteiro: true, cor: "#ec4899", desenho: (c) => (<><Mangas cor={c} larg={21} /><path d="M78 120Q100 112 122 120L121 172L148 252Q100 268 52 252L79 172z" fill={c} {...L} /><path d="M79 172H121" stroke="#fff" strokeWidth="7" /><path d="M56 240Q100 255 144 240" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="2 8" strokeLinecap="round" /><path d="M89 117Q100 130 111 117" fill="none" {...L} /></>) },
  { id: "moletom", nome: "Casaco quentinho", lugar: "cima", cor: "#f97316", desenho: (c) => (<><Mangas cor={c} longa larg={23} /><path d="M74 120Q100 108 126 120L130 212H70z" fill={c} {...L} /><path d="M80 118Q100 142 120 118" fill="none" {...L} /><path d="M100 132V212M82 184H94M106 184H118" {...L} /><path d="M70 206H130" stroke="#fff" strokeWidth="6" opacity=".6" /></>) },
  { id: "capa", nome: "Capa de chuva", lugar: "cima", cor: "#facc15", desenho: (c) => (<><Mangas cor={c} longa larg={23} /><path d="M75 120Q100 110 125 120L140 250H60z" fill={c} {...L} /><path d="M100 118V250" {...L} />{[145, 175, 205].map((y) => <circle key={y} cx={108} cy={y} r="4" fill="#fff" {...L} />)}<path d="M72 205H88M112 222H130" {...L} /></>) },
  { id: "pijama", nome: "Pijama", lugar: "cima", cor: "#818cf8", desenho: (c) => (<><Mangas cor={c} longa /><path d={TRONCO} fill={c} {...L} /><Bolinhas em={[[88, 140, 4], [112, 150, 3], [92, 172, 3], [110, 186, 4], [84, 194, 3]]} /><path d="M89 117Q100 130 111 117" fill="none" {...L} /></>) },
  { id: "tunica", nome: "Túnica de pastor", lugar: "cima", inteiro: true, cor: "#d6b48a", desenho: (c) => (<><Mangas cor={c} longa larg={24} /><path d="M76 120Q100 110 124 120L136 280H64z" fill={c} {...L} /><path d="M90 117L100 145L110 117" fill="none" {...L} /><path d="M71 180H129" stroke="#7c2d12" strokeWidth="9" /><path d="M112 182L118 215" stroke="#7c2d12" strokeWidth="5" strokeLinecap="round" /><path d="M84 200V276M116 220V276" stroke="#1f2937" opacity=".35" strokeWidth="2" /></>) },
  { id: "realeza", nome: "Roupa de rainha", lugar: "cima", inteiro: true, cor: "#7c3aed", desenho: (c) => (<><Mangas cor={c} longa larg={24} /><path d="M78 120Q100 112 122 120L120 170L152 288Q100 300 48 288L80 170z" fill={c} {...L} /><path d="M93 172L84 294H116L107 172z" fill="#fde68a" {...L} /><path d="M79 170H121" stroke="#f59e0b" strokeWidth="9" /><path d="M83 119Q100 142 117 119" fill="none" stroke="#f59e0b" strokeWidth="6" /><circle cx="100" cy="133" r="5" fill="#ef4444" {...L} /></>) },
  { id: "couraca", nome: "Couraça da justiça", lugar: "cima", cor: "#cbd5e1", desenho: (c) => (<><Mangas cor="#b91c1c" /><path d="M72 190H128L134 232H66z" fill="#b91c1c" {...L} /><path d="M83 196V230M100 196V232M117 196V230" {...L} /><path d="M74 118Q100 128 126 118L128 160Q124 200 100 204Q76 200 72 160z" fill={c} {...L} /><path d="M100 138V186M84 154H116" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" /></>) },
  // Parte de baixo
  { id: "calca", nome: "Calça", lugar: "baixo", cor: "#2563eb", desenho: (c) => (<><Calca cor={c} /><path d="M75 206H125" {...L} /></>) },
  { id: "bermuda", nome: "Bermuda", lugar: "baixo", cor: "#16a34a", desenho: (c) => (<><Calca cor={c} ate={246} /><path d="M75 206H125" {...L} /></>) },
  { id: "saia", nome: "Saia", lugar: "baixo", cor: "#8b5cf6", desenho: (c) => (<><path d="M76 196H124L142 252Q100 264 58 252z" fill={c} {...L} /><path d="M88 204L80 254M100 204V258M112 204L120 254" stroke="#1f2937" opacity=".4" strokeWidth="2" /></>) },
  { id: "calca-pijama", nome: "Calça de pijama", lugar: "baixo", cor: "#818cf8", desenho: (c) => (<><Calca cor={c} /><Bolinhas em={[[86, 222, 3], [88, 250, 4], [85, 276, 3], [112, 232, 4], [114, 262, 3]]} /></>) },
  // Pés
  { id: "tenis", nome: "Tênis", lugar: "pes", cor: "#ef4444", desenho: (c) => <Par><path d="M78 292H97V312H66Q64 300 78 298z" fill={c} {...L} /><path d="M65 312H98" stroke="#fff" strokeWidth="5" /><path d="M65 315H98" {...L} /><path d="M78 299L84 304" stroke="#fff" strokeWidth="2.5" /></Par> },
  { id: "sapato", nome: "Sapato de domingo", lugar: "pes", cor: "#78350f", desenho: (c) => <Par><path d="M78 296H97V314H67Q64 302 78 301z" fill={c} {...L} /><path d="M80 299H97" stroke="#fde68a" strokeWidth="3" /></Par> },
  { id: "botas", nome: "Botas", lugar: "pes", cor: "#0ea5e9", desenho: (c) => <Par><path d="M74 262H98V314H64Q62 300 75 298z" fill={c} {...L} /><path d="M73 268H99" stroke="#fff" strokeWidth="5" /></Par> },
  { id: "sandalia", nome: "Sandália", lugar: "pes", cor: "#b45309", desenho: (c) => <Par><path d="M66 310H98V316H66z" fill={c} {...L} /><path d="M70 310Q80 296 92 310M78 290L96 284M78 280L96 290" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" /></Par> },
  { id: "pantufa", nome: "Pantufa de ovelhinha", lugar: "pes", cor: "#f8fafc", desenho: (c) => <Par><ellipse cx="80" cy="304" rx="20" ry="12" fill={c} {...L} /><circle cx="70" cy="301" r="2" fill="#1f2937" /><circle cx="78" cy="301" r="2" fill="#1f2937" /><path d="M62 296L58 288L68 292z" fill="#fbcfe8" {...L} /></Par> },
  // Cabeça
  { id: "laco", nome: "Laço", lugar: "cabeca", cor: "#f43f5e", desenho: (c) => (<><path d="M124 36L98 22V50zM124 36L150 22V50z" fill={c} {...L} /><circle cx="124" cy="36" r="7" fill={c} {...L} /></>) },
  { id: "bone", nome: "Boné", lugar: "cabeca", cor: "#2563eb", desenho: (c) => (<><path d="M60 58Q62 24 100 24T140 58z" fill={c} {...L} /><path d="M92 50H158Q160 62 148 62H92z" fill={c} {...L} /><circle cx="100" cy="25" r="4" fill="#fff" {...L} /></>) },
  { id: "touca", nome: "Touca de lã", lugar: "cabeca", cor: "#dc2626", desenho: (c) => (<><circle cx="100" cy="17" r="10" fill="#fff" {...L} /><path d="M60 54Q62 22 100 22T140 54z" fill={c} {...L} /><rect x="56" y="48" width="88" height="15" rx="7" fill="#fff" {...L} /></>) },
  { id: "chapeu-chuva", nome: "Chapéu de chuva", lugar: "cabeca", cor: "#facc15", desenho: (c) => (<><path d="M64 52Q66 20 100 20T136 52z" fill={c} {...L} /><path d="M46 60Q100 38 154 60Q150 68 100 56Q50 68 46 60z" fill={c} {...L} /></>) },
  { id: "lenco", nome: "Lenço de pastor", lugar: "cabeca", cor: "#f1f5f9", desenho: (c) => (<><path d="M57 60Q58 22 100 22T143 60L152 118L132 112Q144 80 134 56H66Q56 80 68 112L48 118z" fill={c} {...L} /><path d="M60 54Q100 42 140 54" stroke="#b91c1c" strokeWidth="8" fill="none" /></>) },
  { id: "coroa", nome: "Coroa", lugar: "cabeca", cor: "#fbbf24", desenho: (c) => (<><path d="M66 50L60 14L82 32L100 6L118 32L140 14L134 50z" fill={c} {...L} /><circle cx="100" cy="38" r="5" fill="#ef4444" {...L} /><circle cx="80" cy="42" r="4" fill="#38bdf8" {...L} /><circle cx="120" cy="42" r="4" fill="#38bdf8" {...L} /></>) },
  { id: "capacete", nome: "Capacete da salvação", lugar: "cabeca", cor: "#cbd5e1", desenho: (c) => (<><path d="M70 26Q100 -14 130 26L122 34H78z" fill="#dc2626" {...L} /><path d="M57 62Q56 22 100 22T143 62V98L130 92V60H70V92L57 98z" fill={c} {...L} /><path d="M100 24V58" stroke="#f59e0b" strokeWidth="6" /></>) },
  // Enfeites
  { id: "cachecol", nome: "Cachecol", lugar: "extra", cor: "#16a34a", desenho: (c) => (<><path d="M104 124L112 172H128L118 122z" fill={c} {...L} /><rect x="74" y="108" width="52" height="18" rx="9" fill={c} {...L} /><path d="M112 162H126" stroke="#fff" strokeWidth="4" /></>) },
  { id: "cinto", nome: "Cinto da verdade", lugar: "extra", cor: "#92400e", desenho: (c) => (<><rect x="71" y="186" width="58" height="13" rx="3" fill={c} {...L} /><rect x="91" y="183" width="18" height="19" rx="3" fill="#fbbf24" {...L} /></>) },
  { id: "oculos", nome: "Óculos", lugar: "extra", cor: "#1f2937", desenho: (c) => <g fill="#e0f2fe" fillOpacity=".45" stroke={c} strokeWidth="4"><circle cx="85" cy="77" r="12" /><circle cx="115" cy="77" r="12" /><path d="M97 77H103M73 75L61 72M127 75L139 72" /></g> },
  { id: "colar", nome: "Colar", lugar: "extra", cor: "#f59e0b", desenho: (c) => (<><path d="M84 116Q100 152 116 116" fill="none" stroke={c} strokeWidth="4" strokeDasharray="1 6" strokeLinecap="round" /><path d="M100 146C92 139 94 131 100 136C106 131 108 139 100 146z" fill="#ef4444" {...L} /></>) },
  // Na mão
  { id: "biblia", nome: "Bíblia", lugar: "mao", cor: "#1f2937", desenho: (c) => (<><rect x="134" y="176" width="36" height="46" rx="4" fill={c} {...L} /><path d="M168 180V219" stroke="#fef3c7" strokeWidth="4" /><path d="M150 186V210M142 194H158" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" /></>) },
  { id: "guarda-chuva", nome: "Guarda-chuva", lugar: "mao", cor: "#ef4444", vista: "85 -24 120 250", desenho: (c) => (<><path d="M148 20V206Q148 216 157 214" fill="none" stroke="#78350f" strokeWidth="5" strokeLinecap="round" /><path d="M94 38Q98 -20 148 -20T202 38Q190 28 175 38Q162 28 148 38Q134 28 121 38Q106 28 94 38z" fill={c} {...L} /><path d="M121 38Q126 0 148 -20Q170 0 175 38" fill="none" {...L} /></>) },
  { id: "ursinho", nome: "Ursinho", lugar: "mao", cor: "#b45309", desenho: (c) => (<g fill={c} {...L}><circle cx="141" cy="166" r="7" /><circle cx="163" cy="166" r="7" /><ellipse cx="152" cy="206" rx="15" ry="18" /><circle cx="152" cy="177" r="15" /><ellipse cx="152" cy="182" rx="7" ry="5" fill="#fde68a" /><circle cx="146" cy="173" r="1.5" fill="#1f2937" /><circle cx="158" cy="173" r="1.5" fill="#1f2937" /><circle cx="143" cy="223" r="6" /><circle cx="161" cy="223" r="6" /></g>) },
  { id: "cajado", nome: "Cajado", lugar: "mao", cor: "#92400e", vista: "110 88 80 232", desenho: (c) => (<><path d="M147 314V122Q147 98 163 98T177 116" fill="none" stroke="#1f2937" strokeWidth="11" strokeLinecap="round" /><path d="M147 314V122Q147 98 163 98T177 116" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" /></>) },
  { id: "flor", nome: "Tulipa", lugar: "mao", cor: "#ef4444", vista: "115 120 70 110", desenho: (c) => (<><path d="M147 212V156" stroke="#16a34a" strokeWidth="5" /><path d="M147 192Q164 190 166 172Q150 172 147 192z" fill="#16a34a" {...L} /><path d="M133 130Q128 160 147 160T161 130L153 140L147 126L141 140z" fill={c} {...L} /></>) },
  { id: "espada", nome: "Escudo e espada", lugar: "mao", cor: "#dc2626", vista: "10 100 180 150", desenho: (c) => (<><path d="M24 156Q50 162 78 156Q82 214 51 238Q20 214 24 156z" fill={c} {...L} /><path d="M51 172V218M36 188H66" stroke="#fbbf24" strokeWidth="7" strokeLinecap="round" /><path d="M141 190V118L147 106L153 118V190z" fill="#e2e8f0" {...L} /><path d="M132 190H162" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" /><path d="M147 192V212" stroke="#78350f" strokeWidth="7" strokeLinecap="round" /></>) },
];
export const pecaDe = (id: string) => PECAS.find((p) => p.id === id)!;

export const LUGARES: { id: Lugar; nome: string; modelo: string; vista: string }[] = [
  { id: "cima", nome: "Roupa", modelo: "camiseta", vista: "36 104 128 196" },
  { id: "baixo", nome: "Calça", modelo: "calca", vista: "50 188 100 112" },
  { id: "pes", nome: "Pés", modelo: "tenis", vista: "54 256 92 66" },
  { id: "cabeca", nome: "Cabeça", modelo: "bone", vista: "42 2 118 120" },
  { id: "extra", nome: "Enfeite", modelo: "cachecol", vista: "56 60 88 146" },
  { id: "mao", nome: "Na mão", modelo: "ursinho", vista: "118 150 68 84" },
];

/** A roupa sozinha, para os botões. */
export function Miniatura({ peca, cor, className }: { peca: Peca; cor?: string; className?: string }) {
  return (
    <svg viewBox={peca.vista ?? LUGARES.find((l) => l.id === peca.lugar)!.vista} className={className} aria-hidden>
      {peca.desenho(cor ?? peca.cor)}
    </svg>
  );
}

export type Corpo = { menina: boolean; pele: string; cabelo: string };
export type Vestido = Partial<Record<Lugar, { id: string; cor: string }>>;

export function Crianca({ corpo, veste, feliz, id }: { corpo: Corpo; veste: Vestido; feliz?: boolean; id?: string }) {
  const por = (l: Lugar) => {
    const v = veste[l];
    return v && pecaDe(v.id).desenho(v.cor);
  };
  const { pele, cabelo, menina } = corpo;
  return (
    <svg id={id} viewBox="0 -26 210 350" xmlns="http://www.w3.org/2000/svg" className="h-full w-full" role="img" aria-label="Criança">
      {menina && <path d="M58 70Q50 120 62 142Q100 154 138 142Q150 120 142 70z" fill={cabelo} {...L} />}
      {/* Corpo, sempre com camiseta e shortinho brancos */}
      <path d="M86 210V296M114 210V296" stroke="#1f2937" strokeWidth="21" strokeLinecap="round" />
      <path d="M82 305H70M118 305H130" stroke="#1f2937" strokeWidth="17" strokeLinecap="round" />
      <path d="M86 210V296M114 210V296" stroke={pele} strokeWidth="16" strokeLinecap="round" />
      <path d="M86 305H71M114 305H129" stroke={pele} strokeWidth="12" strokeLinecap="round" />
      <path d="M81 130L55 196M119 130L145 196" stroke="#1f2937" strokeWidth="19" strokeLinecap="round" />
      <path d="M81 130L55 196M119 130L145 196" stroke={pele} strokeWidth="14" strokeLinecap="round" />
      <path d="M92 100H108V122H92z" fill={pele} />
      <path d={TRONCO} fill="#fff" {...L} />
      <path d="M75 198H125V230H102L100 218L98 230H75z" fill="#fff" {...L} />
      {por("pes")}
      {por("baixo")}
      {por("cima")}
      {veste.extra && veste.extra.id !== "oculos" && por("extra")}
      {/* Cabeça */}
      <circle cx="59" cy="78" r="8" fill={pele} {...L} />
      <circle cx="141" cy="78" r="8" fill={pele} {...L} />
      <circle cx="100" cy="72" r="41" fill={pele} {...L} />
      <circle cx="78" cy="90" r="6" fill="#fb7185" opacity=".45" />
      <circle cx="122" cy="90" r="6" fill="#fb7185" opacity=".45" />
      {feliz ? (
        <path d="M78 79Q85 70 92 79M108 79Q115 70 122 79" fill="none" {...L} strokeWidth={3.5} />
      ) : (
        <>
          <circle cx="85" cy="77" r="5" fill="#1f2937" />
          <circle cx="115" cy="77" r="5" fill="#1f2937" />
          <circle cx="87" cy="75" r="1.7" fill="#fff" />
          <circle cx="117" cy="75" r="1.7" fill="#fff" />
        </>
      )}
      {feliz ? <path d="M88 91Q100 108 112 91z" fill="#be123c" {...L} /> : <path d="M90 92Q100 101 110 92" fill="none" {...L} />}
      {menina ? (
        <path d="M59 72Q56 28 100 28T141 72Q132 50 104 48Q78 50 70 60Q64 64 59 72z" fill={cabelo} {...L} />
      ) : (
        <path d="M60 66Q54 30 100 26T140 66L132 54L122 58L112 48L98 56L86 48L76 58L67 54z" fill={cabelo} {...L} />
      )}
      {veste.extra?.id === "oculos" && por("extra")}
      {por("cabeca")}
      {por("mao")}
      {/* Mãozinhas por cima do que elas seguram */}
      <circle cx="55" cy="198" r="8.5" fill={pele} {...L} />
      <circle cx="145" cy="198" r="8.5" fill={pele} {...L} />
    </svg>
  );
}
