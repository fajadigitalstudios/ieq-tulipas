"use client";

import { completarNome, sair } from "@/lib/acoes/conta";
import { NOME_COMPLETO } from "@/lib/nome";
import { botaoForm, campo } from "@/components/ui";

const abrir = (d: HTMLDialogElement | null) => {
  if (d && !d.open) d.showModal();
};

/** Pede o nome completo e só fecha quando a pessoa preenche ou sai da conta. */
export function JanelaNome({ nome }: { nome: string }) {
  return (
    <dialog
      ref={abrir}
      onCancel={(e) => e.preventDefault()}
      onClose={(e) => abrir(e.currentTarget)}
      aria-labelledby="nome-titulo"
      className="m-auto w-[calc(100%-1.5rem)] max-w-md rounded-[2.25rem] rounded-br-lg bg-fundo p-6 text-texto backdrop:bg-black/70 sm:p-8"
    >
      <h2 id="nome-titulo" className="font-titulo text-4xl leading-none tracking-wide">
        Qual é o seu nome completo?
      </h2>
      <p className="mt-2">Precisamos do nome e do sobrenome para continuar. É ele que sai no seu certificado e que a equipe da igreja vê.</p>
      <form action={completarNome} className="mt-5 space-y-4">
        <label className="block text-sm font-semibold">
          Nome completo
          <input name="nome" defaultValue={nome} autoComplete="name" autoCapitalize="words" autoFocus required maxLength={120} pattern={NOME_COMPLETO} title="Escreva o nome e o sobrenome" placeholder="Nome e sobrenome" className={`${campo} mt-1`} />
        </label>
        <button className={`${botaoForm} w-full`}>Salvar e continuar</button>
      </form>
      <form action={sair}>
        <button className="mt-2 min-h-11 w-full text-sm font-semibold text-apagado underline underline-offset-4">Sair da conta</button>
      </form>
    </dialog>
  );
}
