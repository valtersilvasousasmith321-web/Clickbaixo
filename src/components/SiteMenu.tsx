"use client";

import { useState } from "react";
import Link from "next/link";
import { MenuIcon, CloseIcon, BagIcon, StarIcon, CalculatorIcon, TargetIcon } from "@/components/icons";

// Menu de "3 barrinhas" na navbar da home — guarda os links que não
// precisam aparecer toda hora pra todo mundo (ex.: cadastro de vendedor no
// marketplace), sem precisar duplicar a fileira de categorias que já
// existe no filtro de busca logo abaixo.
export default function SiteMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-9 h-9 rounded-full text-white/85 hover:text-white hover:bg-white/10 transition-colors"
      >
        {open ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
      </button>

      {open && (
        <>
          {/* Clicar fora fecha o menu */}
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div className="absolute right-0 top-full mt-2 z-50 w-64 rounded-xl border border-[#16181b]/10 bg-white shadow-lg py-2 flex flex-col">
            <Link
              href="/horoscopo"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-[#16181b] hover:bg-[#16181b]/5"
            >
              <StarIcon className="w-4 h-4 text-[var(--theme-primary)]" />
              Horóscopo de hoje
            </Link>
            <Link
              href="/perfil-de-compras"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-[#16181b] hover:bg-[#16181b]/5 border-t border-[#16181b]/10"
            >
              <TargetIcon className="w-4 h-4 text-[var(--theme-primary)]" />
              Qual é o seu perfil de compras?
            </Link>
            <Link
              href="/calculadora"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-[#16181b] hover:bg-[#16181b]/5 border-t border-[#16181b]/10"
            >
              <CalculatorIcon className="w-4 h-4 text-[var(--theme-primary)]" />
              Calculadora de parcelamento
            </Link>
            <Link
              href="/marketplace"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-[#16181b] hover:bg-[#16181b]/5 border-t border-[#16181b]/10"
            >
              <BagIcon className="w-4 h-4 text-[var(--theme-primary)]" />
              Marketplace de vendedores
            </Link>
            <Link
              href="/marketplace/vender"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-[#16181b] hover:bg-[#16181b]/5 border-t border-[#16181b]/10"
            >
              <BagIcon className="w-4 h-4 text-[var(--theme-primary)]" />
              Quer vender aqui? Cadastre-se
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
