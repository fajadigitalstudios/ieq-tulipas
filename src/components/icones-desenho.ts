/**
 * Ícones da IEQ Tulipas, desenhados no mesmo traço do logotipo:
 * linha grossa, pontas retas, cantos vivos, e os símbolos do quadrante
 * (cruz, pomba, cálice, coroa), a tulipa e o coração #PrMks como base.
 * Grade 24×24. Partes cheias usam fill="currentColor".
 */
const CHEIO = 'fill="currentColor" stroke="none"';

export const desenhos = {
  // Símbolos da marca
  cruz: `<path d="M12 2.5v19M5.5 8h13"/>`,
  pomba: `<path d="M3.5 4.5c.6 5.2 3.4 8.3 8.5 8.8L8.2 16l4.3 2.2 1.8-3.1h1.2a3.8 3.8 0 0 0 3.8-3.8V8.6l2.2-1.4-2.3-1a2.6 2.6 0 0 0-4.6 1.4v1.5C12.4 6.4 8.6 5.6 3.5 4.5z"/>`,
  calice: `<path d="M5 3.5h14c0 4.2-2.2 6.4-4.7 7.7-1 .6-1.3 1.6-1.3 2.8v3.2c0 1.2.9 2.4 2.5 3.3h-7c1.6-.9 2.5-2.1 2.5-3.3V14c0-1.2-.3-2.2-1.3-2.8C7.2 9.9 5 7.7 5 3.5z"/><path d="M7.5 6.5h9"/>`,
  coroa: `<path d="M4 7l3 10h10l3-10-4.5 3.5L12 4l-3.5 6.5z"/><path d="M7 20.5h10"/>`,
  tulipa: `<path ${CHEIO} d="M6.5 3.5l3.6 3L12 3l1.9 3.5 3.6-3c1.3 4.8.8 9.4-3.2 10.6-.8.2-1.5.3-2.3.3s-1.5-.1-2.3-.3C5.7 12.9 5.2 8.3 6.5 3.5z"/><path d="M12 14.5v7"/><path ${CHEIO} d="M12 19.5c-1.6-2.4-4-3-6-1.8 2 1.6 3.9 2 6 1.8z"/>`,
  coracao: `<path ${CHEIO} d="M12 6.2C10.2 3 3.5 3.3 3.5 9c0 5 4.6 8.8 8.5 12 3.9-3.2 8.5-7 8.5-12 0-5.7-6.7-6-8.5-2.8z"/><path stroke="var(--icone-corte, #fff)" stroke-width="1.6" d="M12.2 4.5l-.4 17M3.5 11.5c5.5-1.6 11.5-1.6 17 0"/>`,
  // Vida com Deus
  vela: `<path d="M9 10.5h6v11H9z"/><path ${CHEIO} d="M12 2.5c2.4 2.2 2.6 4.6 0 6.2-2.6-1.6-2.4-4 0-6.2z"/>`,
  chama: `<path d="M12 2.5c.8 4.2 6.5 6 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.2 1.8-4.6 2.3-7.3 2 1.2 3 3 3.2 5.3 1.4-2.6 1.2-6.4 1-9.5z"/>`,
  livro: `<path d="M2.5 5h6.5a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2.5zM21.5 5H15a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5h7z"/>`,
  biblia: `<path d="M5 2.5h14v19H7.3A2.3 2.3 0 0 1 5 19.2z"/><path d="M5 19.2A2.3 2.3 0 0 1 7.3 17H19M12 5.5v8M9 8.3h6"/>`,
  musica: `<path d="M9 18V4.5l11-2V16"/><path ${CHEIO} d="M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>`,
  maos: `<path d="M7 21.5v-4L3.5 12V5.5a1.5 1.5 0 0 1 3 0V11M10.5 21.5v-5.2c0-1.4-.6-2.6-1.7-3.4L6.5 11M17 21.5v-4l3.5-5.5V5.5a1.5 1.5 0 0 0-3 0V11M13.5 21.5v-5.2c0-1.4.6-2.6 1.7-3.4l2.3-1.9"/>`,
  balao: `<path d="M3 3.5h18v13H9.5L4.5 21v-4.5H3z"/><path d="M7.5 8.5h9M7.5 12h6"/>`,
  aspas: `<path d="M3 3.5h18v13H9.5L4.5 21v-4.5H3z"/><path ${CHEIO} d="M7 7h3.5v3.5L9 13H7.5l1-2.5H7zM13 7h3.5v3.5L15 13h-1.5l1-2.5H13z"/>`,
  // Assistir e estudar
  play: `<path ${CHEIO} d="M7 3.5l13 8.5-13 8.5z"/>`,
  tela: `<path d="M2.5 4h19v13h-19zM8 21h8"/><path ${CHEIO} d="M10 7.5l5 3-5 3z"/>`,
  capelo: `<path d="M1.5 9L12 4l10.5 5L12 14z"/><path d="M5.5 11v5.5c3.5 2.6 9.5 2.6 13 0V11M22.5 9v6"/>`,
  controle: `<path d="M6.5 7.5h11a4.5 4.5 0 0 1 4.5 4.5v1a4.3 4.3 0 0 1-7.6 2.8L13.7 15h-3.4l-.7.8A4.3 4.3 0 0 1 2 13v-1a4.5 4.5 0 0 1 4.5-4.5z"/><path d="M7 9.8v4.4M4.8 12h4.4"/><path ${CHEIO} d="M15 10.5h2v2h-2zM17.5 12.8h2v2h-2z"/>`,
  trofeu: `<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3.5c0 3 1.5 5 3.7 5.5M17 5h3.5c0 3-1.5 5-3.7 5.5M12 14v4M7.5 21h9M9.5 18h5"/>`,
  medalha: `<path d="M8 2.5l4 6 4-6"/><circle cx="12" cy="15" r="6"/><path ${CHEIO} d="M12 11.5l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z"/>`,
  documento: `<path d="M5 2.5h9.5l4.5 4.5v14.5H5z"/><path d="M14 2.5V7.5h5M8.5 12.5h7M8.5 16.5h5"/>`,
  lapis: `<path d="M3.5 20.5l1-5L15.5 4.5l4 4-11 11z"/><path d="M13 7l4 4"/>`,
  folha: `<path d="M20.5 3.5C9 3.5 3.5 8 3.5 15c0 2 .5 3.8 1.5 5.5C14 20.5 20.5 15 20.5 3.5z"/><path d="M5 20.5C8 15 12 11 16 8"/>`,
  brilho: `<path ${CHEIO} d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>`,
  lampada: `<path d="M9 17.5v-2.2C6.8 14 5.5 11.8 5.5 9.5a6.5 6.5 0 0 1 13 0c0 2.3-1.3 4.5-3.5 5.8v2.2zM9.5 21h5"/>`,
  // Igreja e agenda
  igreja: `<path d="M12 1.5v5M9.5 3.5h5M4.5 21.5V11.5L12 6.5l7.5 5v10z"/><path d="M10 21.5v-5h4v5"/>`,
  calendario: `<path d="M3 4.5h18v17H3zM3 9.5h18M8 2v4.5M16 2v4.5"/><path ${CHEIO} d="M7 12.5h3v3H7z"/>`,
  relogio: `<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2.5"/>`,
  pino: `<path d="M12 22s-7.5-6.4-7.5-12.5a7.5 7.5 0 0 1 15 0C19.5 15.6 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.7"/>`,
  bussola: `<circle cx="12" cy="12" r="9.5"/><path ${CHEIO} d="M16.5 7.5l-2.6 6.4-6.4 2.6 2.6-6.4z"/>`,
  pessoas: `<circle cx="9" cy="7.5" r="3.5"/><path d="M2 21c0-4.4 3.1-7 7-7s7 2.6 7 7M15.5 4.2a3.5 3.5 0 0 1 0 6.6M18 14.3c2.4.7 4 2.9 4 6.7"/>`,
  usuario: `<circle cx="12" cy="7.5" r="4.5"/><path d="M3.5 21.5c0-5 3.8-7.5 8.5-7.5s8.5 2.5 8.5 7.5"/>`,
  ola: `<path d="M7.5 12.5V5a1.5 1.5 0 0 1 3 0v6M10.5 10V3.5a1.5 1.5 0 0 1 3 0V10.5M13.5 10V5a1.5 1.5 0 0 1 3 0v8.5a8 8 0 0 1-8 8c-2.8 0-4.4-1.2-6-3.8L1.5 15.5A1.5 1.5 0 0 1 4 14l3.5 3"/>`,
  aliancas: `<circle cx="8.5" cy="13.5" r="6"/><circle cx="15.5" cy="13.5" r="6"/><path d="M10.5 4.5l1.5-2 1.5 2"/>`,
  globo: `<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3.3 3 3.3 16 0 19M12 2.5c-3.3 3-3.3 16 0 19"/>`,
  camera: `<path d="M2.5 7h4.2l2-3h6.6l2 3h4.2v13.5h-19z"/><circle cx="12" cy="13.3" r="3.8"/>`,
  imagem: `<path d="M2.5 4h19v16h-19z"/><path d="M2.5 16.5l5.5-5.5 4.5 4.5 3-3 6 6"/><path ${CHEIO} d="M14.5 7h3v3h-3z"/>`,
  sino: `<path d="M5.5 17v-6a6.5 6.5 0 0 1 13 0v6l2 2h-17zM9.5 21.5h5"/>`,
  presente: `<path d="M3 8h18v4H3zM4.5 12h15v9.5h-15zM12 8v13.5M12 8c-1.5-3-5-4.5-6-2.5S8.5 8 12 8zM12 8c1.5-3 5-4.5 6-2.5S15.5 8 12 8z"/>`,
  // Contato
  whatsapp: `<path d="M3.5 20.5l1.4-4.2a8.5 8.5 0 1 1 3.1 3z"/><path d="M8.5 8c0 4 3.5 7.5 7.5 7.5l1-2-2.5-1-1 1c-1.2-.4-2.6-1.8-3-3l1-1-1-2.5z"/>`,
  instagram: `<path d="M3 3h18v18H3z"/><circle cx="12" cy="12" r="4.2"/><path ${CHEIO} d="M16.2 5.6h2.2v2.2h-2.2z"/>`,
  youtube: `<path d="M2 5h20v14H2z"/><path ${CHEIO} d="M10 8.5l5.5 3.5-5.5 3.5z"/>`,
  envelope: `<path d="M2.5 5h19v14h-19z"/><path d="M2.5 5l9.5 8 9.5-8"/>`,
  celular: `<path d="M6.5 2h11v20h-11z"/><path d="M10.5 18.5h3"/>`,
  // Utilidades
  casa: `<path d="M2.5 11L12 3.5l9.5 7.5M5 9.2V21h14V9.2"/><path d="M10 21v-6h4v6"/>`,
  engrenagem: `<path d="M3 6h9M16 6h5M3 12h3M10 12h11M3 18h11M18 18h3"/><path d="M12 4v4h4V4zM6 10v4h4v-4zM14 16v4h4v-4z"/>`,
  cadeado: `<path d="M4.5 10.5h15v11h-15z"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 14.5v3"/>`,
  chave: `<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L20.5 2.5M16.5 6.5l2.5 2.5M14 9l2 2"/>`,
  estrela: `<path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/>`,
  check: `<path d="M3.5 12.5l5.5 5.5L20.5 6"/>`,
  mais: `<path d="M12 3.5v17M3.5 12h17"/>`,
  fechar: `<path d="M5 5l14 14M19 5L5 19"/>`,
  seta: `<path d="M3.5 12h16M13 5.5l6.5 6.5-6.5 6.5"/>`,
  externo: `<path d="M13.5 3h7.5v7.5M21 3l-10 10M18 14v7H3V6h7"/>`,
  lupa: `<circle cx="10.5" cy="10.5" r="7"/><path d="M15.5 15.5l6 6"/>`,
  baixar: `<path d="M12 2.5v13M6 10l6 6 6-6M3 21h18"/>`,
  salvar: `<path d="M3 3h14.5L21 6.5V21H3z"/><path d="M7 3v5h9V3M7 21v-7h10v7"/>`,
  link: `<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.3-3.3a4.5 4.5 0 0 0-6.4-6.4L11.8 5.8M14 10a4.5 4.5 0 0 0-6.4 0l-3.3 3.3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5"/>`,
  marcador: `<path d="M5.5 2.5h13v19L12 16.5l-6.5 5z"/>`,
  caixa: `<path d="M2.5 13.5H8l1.2 3h5.6l1.2-3h5.5M2.5 13.5L5.8 4h12.4l3.3 9.5v7h-19z"/>`,
  ampulheta: `<path d="M5.5 2.5h13M5.5 21.5h13M7 2.5c0 6 10 5.5 10 9.5s-10 3.5-10 9.5M17 2.5c0 6-10 5.5-10 9.5s10 3.5 10 9.5"/>`,
  editar: `<path d="M12 4.5H3.5v16h16V12"/><path d="M9 15l.8-3.8 8.7-8.7 3 3-8.7 8.7z"/>`,
  lista: `<path d="M8.5 5.5h13M8.5 12h13M8.5 18.5h13"/><path ${CHEIO} d="M2.5 4h3v3h-3zM2.5 10.5h3v3h-3zM2.5 17h3v3h-3z"/>`,
  ondas: `<path ${CHEIO} d="M10 9.5h4v4h-4z"/><path d="M7.5 7a6 6 0 0 0 0 9M16.5 7a6 6 0 0 1 0 9M4.5 4a10 10 0 0 0 0 15M19.5 4a10 10 0 0 1 0 15"/>`,
  pausa: `<path d="M8 4.5v15M16 4.5v15"/>`,
  compartilhar: `<path d="M8.5 10.5l7-4M8.5 13.5l7 4"/><circle cx="18" cy="5" r="2.8"/><circle cx="6" cy="12" r="2.8"/><circle cx="18" cy="19" r="2.8"/>`,
} as const;

export type NomeIcone = keyof typeof desenhos;
