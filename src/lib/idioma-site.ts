/** Idioma que a pessoa escolheu no tradutor do site (cookie do Google Tradutor). "pt" quando não traduziu. */
export function idiomaDoSite(): string {
  if (typeof document === "undefined") return "pt";
  const m = document.cookie.match(/(?:^|; )googtrans=\/pt\/([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "pt";
}

/** Código de voz/legenda para cada idioma do seletor. */
export const VOZ_DO_IDIOMA: Record<string, string> = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  it: "it-IT",
  de: "de-DE",
  ht: "fr-FR", // crioulo haitiano: quase nenhum celular tem voz; o francês é o mais próximo
  ru: "ru-RU",
  ar: "ar-SA",
  "zh-CN": "zh-CN",
  ja: "ja-JP",
  ko: "ko-KR",
};

/** Parâmetros do YouTube para mostrar legendas no idioma escolhido no site (quando o vídeo tem legenda). */
export function legendasYoutube(): Record<string, string | number> {
  const idioma = idiomaDoSite();
  if (idioma === "pt") return {};
  const cod = idioma === "zh-CN" ? "zh-Hans" : idioma;
  return { hl: cod, cc_lang_pref: cod, cc_load_policy: 1 };
}
