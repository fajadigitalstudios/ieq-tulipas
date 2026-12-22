"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapaLeaflet } from "leaflet";
import { Icone } from "@/components/icone";

type Props = { lat: number; lng: number; endereco: string; cidade: string; mapaUrl?: string | null };

const BRASIL: [number, number] = [-14.5, -52];
const JUNDIAI: [number, number] = [-23.19, -46.9];
const FASES = ["Brasil", "Jundiaí · SP", "IEQ Tulipas"] as const;

/** Mapa que "voa" do Brasil inteiro até a porta da igreja, com links para Maps, Street View e Waze. */
export function MapaChegada({ lat, lng, endereco, cidade, mapaUrl }: Props) {
  const caixa = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaLeaflet | null>(null);
  const voar = useRef<() => void>(() => {});
  const [fase, setFase] = useState(0);

  useEffect(() => {
    let vivo = true;
    let observador: IntersectionObserver | null = null;
    let chegando: IntersectionObserver | null = null;
    const tempos: number[] = [];

    const montar = () => import("leaflet").then((L) => {
      if (!vivo || !caixa.current) return;
      const celular = window.innerWidth < 640;
      const m = L.map(caixa.current, { center: BRASIL, zoom: celular ? 3 : 4, scrollWheelZoom: false, zoomControl: false, attributionControl: true });
      if (!celular) L.control.zoom({ position: "bottomright" }).addTo(m);
      mapa.current = m;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(m);
      const pino = L.divIcon({
        className: "",
        html: '<span class="mapa-pino"><span class="mapa-pino-onda"></span><span class="mapa-pino-ponto"></span></span>',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker([lat, lng], { icon: pino, title: "IEQ Tulipas" }).addTo(m);

      const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      voar.current = () => {
        tempos.forEach(clearTimeout);
        if (parado) {
          m.setView([lat, lng], 17);
          setFase(2);
          return;
        }
        m.setView(BRASIL, celular ? 3 : 4, { animate: false });
        setFase(0);
        tempos.push(
          window.setTimeout(() => {
            setFase(1);
            m.flyTo(JUNDIAI, 11, { duration: 3.2 });
            m.once("moveend", () => {
              tempos.push(
                window.setTimeout(() => {
                  setFase(2);
                  m.flyTo([lat, lng], 17, { duration: 2.8 });
                }, 700),
              );
            });
          }, 700),
        );
      };

      // No celular abre direto na igreja: o voo baixa mais de 1 MB de mapa e só roda se a pessoa tocar no botão
      if (celular) {
        m.setView([lat, lng], 16);
        setFase(2);
        return;
      }
      observador = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            observador?.disconnect();
            voar.current();
          }
        },
        { threshold: 0.4 },
      );
      observador.observe(caixa.current);
    });
    // O programa do mapa só baixa quando a pessoa chega perto dele
    if (caixa.current && "IntersectionObserver" in window) {
      chegando = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        chegando?.disconnect();
        montar();
      }, { rootMargin: "300px" });
      chegando.observe(caixa.current);
    } else montar();

    return () => {
      vivo = false;
      observador?.disconnect();
      chegando?.disconnect();
      tempos.forEach(clearTimeout);
      mapa.current?.remove();
      mapa.current = null;
    };
  }, [lat, lng]);

  const ll = `${lat},${lng}`;
  const links = [
    { href: mapaUrl || `https://www.google.com/maps/search/?api=1&query=${ll}`, icone: "pino" as const, rotulo: "Google Maps", cor: "bg-vermelho text-white" },
    { href: `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${ll}`, icone: "camera" as const, rotulo: "Ver a rua", cor: "bg-azul text-white" },
    { href: `https://waze.com/ul?ll=${ll}&navigate=yes`, icone: "seta" as const, rotulo: "Ir com Waze", cor: "bg-[#33ccff] text-zinc-900" },
  ];

  return (
    <div>
      <div className="relative overflow-hidden rounded-[2.25rem] rounded-br-lg">
        <div ref={caixa} className="h-[340px] w-full bg-azul-claro sm:h-[440px]" role="img" aria-label={`Mapa: ${endereco}, ${cidade}`} />
        <div className="pointer-events-none absolute left-3 top-3 z-[500] flex gap-1.5">
          {FASES.map((f, i) => (
            <span key={f} className={`rounded-full px-3 py-1 text-xs font-bold shadow transition-all duration-500 ${i === fase ? "bg-zinc-900 text-white" : i < fase ? "bg-white/90 text-zinc-600 max-sm:hidden" : "hidden"}`}>
              {f}
            </span>
          ))}
        </div>
        <div className={`absolute inset-x-3 bottom-3 z-[500] rounded-2xl bg-white/95 p-3 text-zinc-900 shadow-lg transition-all duration-700 sm:right-auto sm:max-w-sm ${fase === 2 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
          <p className="font-bold leading-tight">IEQ Tulipas</p>
          <p className="text-sm">{endereco}</p>
          <p className="text-xs text-zinc-600">{cidade}</p>
        </div>
        <button type="button" onClick={() => voar.current()} className="absolute right-3 top-3 z-[500] flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-zinc-900 shadow">
          <Icone nome="recomecar" className="h-3.5 w-3.5" /> Ver o voo
        </button>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {links.map((l) => (
          <li key={l.rotulo}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" className={`flex h-full flex-col items-center justify-center gap-1 rounded-2xl px-2 py-3 text-center text-sm font-bold transition active:scale-[0.97] ${l.cor}`}>
              <Icone nome={l.icone} className="h-6 w-6" />
              {l.rotulo}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
