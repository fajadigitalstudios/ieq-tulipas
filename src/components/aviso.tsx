/** Mensagem de retorno de um formulário (lida da URL). */
export function Aviso({ tipo, children }: { tipo: "ok" | "erro" | "info"; children: React.ReactNode }) {
  const c = { ok: "border-green-200 bg-green-50 text-green-900", erro: "border-red-200 bg-red-50 text-red-900", info: "border-blue-200 bg-blue-50 text-blue-900" }[tipo];
  return (
    <p role={tipo === "erro" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${c}`}>
      {children}
    </p>
  );
}
