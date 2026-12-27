"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { passosDoAparelho } from "@/components/instalar-app";
import { desligarAparelho, ligarAparelho, salvarLembretes } from "@/lib/acoes/lembretes";
import { ANTES, caminhoAgenda, HORAS, type Lembretes as Escolhas } from "@/lib/lembretes";

const temAviso = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const noIphone = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const nada = () => () => {};
/** false no servidor e na primeira pintura; depois, o que o aparelho responder. */
const useAparelho = (f: () => boolean) => useSyncExternalStore(nada, f, () => false);

const botao = "flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-center font-bold transition active:scale-[0.98]";
const lista = "min-h-11 rounded-full border border-texto/30 bg-fundo px-4 font-semibold";

function Chave({ ligado, mudar, titulo, texto, children }: { ligado: boolean; mudar: (v: boolean) => void; titulo: string; texto: string; children?: ReactNode }) {
  return (
    <li className="py-5 first:pt-0">
      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4">
        <span>
          <span className="block text-lg font-bold leading-snug">{titulo}</span>
          <span className="block text-sm text-apagado">{texto}</span>
        </span>
        <input type="checkbox" role="switch" checked={ligado} onChange={(e) => mudar(e.target.checked)} className="peer sr-only" />
        <span aria-hidden className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-azul ${ligado ? "border-texto bg-texto" : "border-apagado bg-transparent"}`}>
          <span className={`absolute top-1 left-1 h-5 w-5 rounded-full transition-transform ${ligado ? "translate-x-6 bg-amarelo" : "bg-apagado"}`} />
        </span>
      </label>
      {ligado && children && <div className="mt-3">{children}</div>}
    </li>
  );
}

export function Lembretes({ logado, inicial, token: tokenSalvo, chave }: { logado: boolean; inicial: Escolhas; token: string | null; chave: string | null }) {
  const [l, setL] = useState(inicial);
  const [token, setToken] = useState(tokenSalvo);
  const [recado, setRecado] = useState("");
  const [passos, setPassos] = useState<string[] | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const suporta = useAparelho(temAviso);
  const iphone = useAparelho(noIphone);
  const permitido = useAparelho(() => temAviso() && Notification.permission === "granted" && localStorage.getItem("avisos-ligados") === "1");
  const [ligadoAgora, setLigadoAgora] = useState<boolean | null>(null);
  const ligado = ligadoAgora ?? permitido;

  const mudar = async (parte: Partial<Escolhas>) => {
    const novo = { ...l, ...parte };
    setL(novo);
    if (!logado) return;
    const r = await salvarLembretes(novo).catch(() => ({ erro: "Sem internet. Tente de novo." }));
    if ("erro" in r) {
      setL(l);
      setRecado(r.erro);
    } else {
      setToken(r.token);
      setRecado("Guardado.");
    }
  };

  const ligar = async () => {
    if (!suporta) return setPassos(iphone ? [...passosDoAparelho(), "Abra a igreja pelo ícone novo e volte aqui em Lembretes."] : ["Este navegador não mostra avisos. Abra o site no Chrome, ou use a agenda do celular, aqui embaixo."]);
    setOcupado(true);
    setRecado("");
    try {
      if ((await Notification.requestPermission()) !== "granted") return setRecado("O celular não deixou. Libere os avisos deste site nas configurações do navegador.");
      if (!chave) return setRecado("Os avisos na tela ainda estão sendo preparados. Tente de novo daqui a pouco.");
      await navigator.serviceWorker.register("/sw.js");
      const reg = await navigator.serviceWorker.ready;
      const s = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chave }));
      const k = s.toJSON().keys;
      if (!k || !(await ligarAparelho(s.endpoint, k.p256dh, k.auth))) throw new Error("não guardou");
      localStorage.setItem("avisos-ligados", "1");
      setLigadoAgora(true);
      await reg.showNotification("Tudo certo!", { body: "É assim que o seu lembrete vai aparecer.", icon: "/marca/icone-app-512.png", data: "/lembretes" });
    } catch {
      setRecado("Não consegui ligar os avisos. Confira a internet e tente de novo.");
    } finally {
      setOcupado(false);
    }
  };

  const desligar = async () => {
    setOcupado(true);
    try {
      const s = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
      if (s) {
        await desligarAparelho(s.endpoint);
        await s.unsubscribe();
      }
      localStorage.removeItem("avisos-ligados");
      setLigadoAgora(false);
      setRecado("Avisos desligados neste aparelho.");
    } catch {
      setRecado("Não consegui desligar. Tente de novo.");
    } finally {
      setOcupado(false);
    }
  };

  const agenda = caminhoAgenda(l, token);
  const abrir = (como: "iphone" | "google") => {
    const webcal = `webcal://${window.location.host}${agenda}`;
    if (como === "iphone") window.location.href = webcal;
    else window.open(`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-10">
      <section aria-labelledby="o-que">
        <h2 id="o-que" className="mb-5 font-titulo text-4xl leading-none tracking-wide">1. O que você quer lembrar</h2>
        <ul className="divide-y divide-linha">
          <Chave ligado={l.devocional} mudar={(devocional) => mudar({ devocional })} titulo="Devocional do dia" texto="Todos os dias, no horário que você escolher">
            <label className="flex items-center gap-3 font-semibold">
              Todo dia às
              <select value={l.devocional_hora} onChange={(e) => mudar({ devocional_hora: e.target.value })} className={lista}>
                {HORAS.map((h) => <option key={h}>{h}</option>)}
              </select>
            </label>
          </Chave>
          <Chave ligado={l.cultos} mudar={(cultos) => mudar({ cultos })} titulo="Cultos e eventos" texto="Tudo o que a igreja marcar na agenda">
            <label className="flex items-center gap-3 font-semibold">
              Avisar
              <select value={l.cultos_minutos} onChange={(e) => mudar({ cultos_minutos: Number(e.target.value) })} className={lista}>
                {ANTES.map(([m, nome]) => <option key={m} value={m}>{nome}</option>)}
              </select>
            </label>
          </Chave>
          {logado ? (
            <Chave ligado={l.escalas} mudar={(escalas) => mudar({ escalas })} titulo="Minhas escalas" texto="Quando o líder escalar você, na véspera e no dia" />
          ) : (
            <li className="py-5">
              <p className="text-lg font-bold">Minhas escalas</p>
              <p className="text-sm text-apagado">
                Para lembrar dos dias em que você serve, <Link href="/entrar?voltar=/lembretes" className="font-semibold text-texto underline underline-offset-4">entre na sua conta</Link>.
              </p>
            </li>
          )}
        </ul>
        <p role="status" className="min-h-6 text-sm font-semibold">{recado}</p>
      </section>

      <section aria-labelledby="agenda">
        <h2 id="agenda" className="font-titulo text-4xl leading-none tracking-wide">2. Na agenda do celular</h2>
        <p className="mt-2">Os dias entram na agenda que você já usa, com alarme. Funciona mesmo com o site fechado.</p>
        {agenda ? (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {iphone ? (
                <button type="button" onClick={() => abrir("iphone")} className={`${botao} bg-texto text-fundo`}>
                  <Icone nome="calendario" className="h-5 w-5" /> Pôr na agenda do iPhone
                </button>
              ) : (
                <a href={`${agenda}&baixar=1`} className={`${botao} bg-texto text-fundo`}>
                  <Icone nome="calendario" className="h-5 w-5" /> Pôr na agenda do celular
                </a>
              )}
              <button type="button" onClick={() => abrir("google")} className={`${botao} border-2 border-texto`}>
                Google Agenda, no computador
              </button>
            </div>
            <p className="mt-3 text-sm text-apagado">
              {iphone
                ? "Toque em Assinar e deixe a opção Remover Alarmes desligada. A agenda se atualiza sozinha quando a igreja mudar algo."
                : "Abra o arquivo baixado e confirme com a sua agenda. Se a igreja mudar um horário, baixe de novo. Pelo computador, o Google atualiza sozinho e avisa conforme as configurações da sua agenda."}
            </p>
          </>
        ) : (
          <p className="mt-4 rounded-[1.75rem] rounded-br-lg bg-suave p-5">Ligue alguma opção acima para o botão aparecer.</p>
        )}
      </section>

      <section aria-labelledby="tela">
        <h2 id="tela" className="font-titulo text-4xl leading-none tracking-wide">3. Na tela do celular</h2>
        <p className="mt-2">Um aviso da igreja aparece na tela na hora certa, como os dos seus aplicativos.</p>
        {!logado ? (
          <Link href="/entrar?voltar=/lembretes" className={`${botao} mt-4 bg-texto text-fundo sm:w-fit`}>Entrar para receber avisos</Link>
        ) : ligado ? (
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <p className="font-bold">Ligado neste aparelho.</p>
            <button type="button" disabled={ocupado} onClick={desligar} className={`${botao} border-2 border-texto disabled:opacity-60`}>Desligar aqui</button>
          </div>
        ) : (
          <button type="button" disabled={ocupado} onClick={ligar} className={`${botao} mt-4 w-full bg-texto text-fundo disabled:opacity-60 sm:w-fit`}>
            <Icone nome="sino" className="h-5 w-5" /> {ocupado ? "Ligando..." : "Ligar avisos neste celular"}
          </button>
        )}
        <div aria-live="polite">
          {passos && (
            <>
              {iphone && <p className="mt-4 font-bold">No iPhone, primeiro coloque a igreja na tela inicial:</p>}
              <ol className="mt-2 list-decimal space-y-1.5 pl-6">{passos.map((p) => <li key={p}>{p}</li>)}</ol>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
