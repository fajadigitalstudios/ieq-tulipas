import Image from "next/image";
import { criarClienteServidor } from "@/lib/supabase/server";
import { tirarFoto, usarComoCapa } from "@/lib/acoes/fotos";
import { EnviarFotos } from "@/components/painel/enviar-fotos";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";

const LIMITE = 60;

/** Fotos do álbum dentro do Painel: enviar várias, escolher a capa e tirar. */
export async function FotosAlbum({ galeriaId }: { galeriaId: string }) {
  const supabase = await criarClienteServidor();
  const [{ data: fotos }, { data: g }] = await Promise.all([
    supabase.from("galeria_fotos").select("id, url").eq("galeria_id", galeriaId).order("ordem"),
    supabase.from("galerias").select("capa_url").eq("id", galeriaId).maybeSingle(),
  ]);
  const lista = fotos ?? [];

  return (
    <section className="mt-6 rounded-3xl bg-suave p-4 sm:p-6">
      <h2 className="font-titulo text-3xl tracking-wide">
        📷 Fotos do álbum <span className="text-apagado">({lista.length})</span>
      </h2>
      <p className="mt-1 text-sm text-apagado">
        Escolha só as melhores, umas 10 a 20. Fotos com pessoas reconhecíveis só com autorização delas. Evite rosto de criança sem autorização dos pais.
      </p>
      <div className="mt-4">
        <EnviarFotos galeriaId={galeriaId} jaTem={lista.length} limite={LIMITE} />
      </div>
      {!!lista.length && (
        <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {lista.map((f) => {
            const capa = g?.capa_url === f.url;
            return (
              <li key={f.id} className={`overflow-hidden rounded-xl bg-fundo ${capa ? "ring-4 ring-amarelo" : ""}`}>
                <div className="relative aspect-square">
                  <Image src={f.url} alt="" fill sizes="(max-width: 640px) 33vw, 180px" className="object-cover" />
                  {capa && <span className="absolute left-1 top-1 rounded-full bg-amarelo px-2 py-0.5 text-[10px] font-bold">CAPA</span>}
                </div>
                <div className="flex">
                  {!capa && (
                    <form action={usarComoCapa} className="flex-1">
                      <input type="hidden" name="id" value={f.id} />
                      <button className="h-9 w-full text-xs font-semibold hover:bg-suave" title="Usar como capa">
                        ⭐ Capa
                      </button>
                    </form>
                  )}
                  <form action={tirarFoto} className="flex-1">
                    <input type="hidden" name="id" value={f.id} />
                    <BotaoConfirmar pergunta="Tirar esta foto do álbum? Não tem volta." className="h-9 w-full text-xs font-semibold text-red-700 hover:bg-red-50">
                      ✕ Tirar
                    </BotaoConfirmar>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
