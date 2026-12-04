"use client";

import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Loga no console do servidor/navegador pra investigação; não temos
    // um serviço externo de monitoramento de erros configurado ainda.
    console.error(error);
  }, [error]);

  return (
    <main
      id="conteudo-principal"
      className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24 max-w-xl mx-auto w-full"
    >
      <span className="text-7xl mb-4" aria-hidden="true">
        ⚠️
      </span>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
        Ops, algo deu errado
      </h1>
      <p className="text-white/70 mb-8">
        Tivemos um probleminha ao carregar essa página. Tenta de novo — se o
        erro continuar, volta daqui a pouco.
      </p>
      <button
        type="button"
        onClick={retry}
        className="inline-flex items-center justify-center rounded-xl px-6 py-3 font-bold transition-transform hover:scale-105 active:scale-95"
        style={{
          backgroundColor: "var(--theme-primary)",
          color: "var(--theme-text-on-primary)",
        }}
      >
        Tentar de novo
      </button>
    </main>
  );
}
