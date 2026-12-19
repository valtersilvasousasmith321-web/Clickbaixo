"use client";

import { useMemo, useState } from "react";

function formatBRL(value: number): string {
  if (!Number.isFinite(value)) return "R$ 0,00";
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function parseInput(raw: string): number {
  const normalized = raw.replace(/\./g, "").replace(",", ".").replace(/[^0-9.]/g, "");
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? n : 0;
}

type Tab = "parcelamento" | "desconto";

export default function CalculadoraClient() {
  const [tab, setTab] = useState<Tab>("parcelamento");

  return (
    <div className="guide-card rounded-2xl p-5 sm:p-7 max-w-xl mx-auto">
      <div className="flex gap-2 mb-6 p-1 rounded-full bg-[#16181b]/5 w-fit mx-auto">
        <button
          onClick={() => setTab("parcelamento")}
          className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
            tab === "parcelamento"
              ? "bg-[var(--theme-primary)] text-white"
              : "text-[#16181b]/60 hover:text-[#16181b]"
          }`}
        >
          Parcelamento
        </button>
        <button
          onClick={() => setTab("desconto")}
          className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
            tab === "desconto"
              ? "bg-[var(--theme-primary)] text-white"
              : "text-[#16181b]/60 hover:text-[#16181b]"
          }`}
        >
          Desconto e Economia
        </button>
      </div>

      {tab === "parcelamento" ? <ParcelamentoCalc /> : <DescontoCalc />}
    </div>
  );
}

function ParcelamentoCalc() {
  const [precoRaw, setPrecoRaw] = useState("");
  const [parcelas, setParcelas] = useState(10);
  const [comJuros, setComJuros] = useState(false);
  const [jurosRaw, setJurosRaw] = useState("1,99");

  const preco = parseInput(precoRaw);
  const jurosMes = parseInput(jurosRaw) / 100;

  const resultado = useMemo(() => {
    if (preco <= 0 || parcelas <= 0) return null;
    if (!comJuros || jurosMes <= 0) {
      const valorParcela = preco / parcelas;
      return { valorParcela, total: preco, jurosPago: 0 };
    }
    // Tabela Price (juros compostos simples por parcela) — fórmula padrão
    // de financiamento, a mesma usada por bancos e lojas pra parcelamento com juros.
    const i = jurosMes;
    const fator = (i * Math.pow(1 + i, parcelas)) / (Math.pow(1 + i, parcelas) - 1);
    const valorParcela = preco * fator;
    const total = valorParcela * parcelas;
    return { valorParcela, total, jurosPago: total - preco };
  }, [preco, parcelas, comJuros, jurosMes]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-xs font-bold text-[#16181b]/70 mb-1 block">
          Preço do produto (à vista)
        </label>
        <input
          type="text"
          inputMode="decimal"
          placeholder="Ex: 1.200,00"
          value={precoRaw}
          onChange={(e) => setPrecoRaw(e.target.value)}
          className="w-full rounded-lg border border-[#16181b]/15 px-3 py-2.5 text-sm font-semibold text-[#16181b] focus:outline-none focus:border-[var(--theme-primary)]"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-[#16181b]/70 mb-1 block">
          Em quantas vezes? <span className="font-normal text-[#16181b]/50">({parcelas}x)</span>
        </label>
        <input
          type="range"
          min={1}
          max={24}
          value={parcelas}
          onChange={(e) => setParcelas(parseInt(e.target.value, 10))}
          className="w-full accent-[var(--theme-primary)]"
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-[#16181b] cursor-pointer">
        <input
          type="checkbox"
          checked={comJuros}
          onChange={(e) => setComJuros(e.target.checked)}
          className="accent-[var(--theme-primary)] w-4 h-4"
        />
        Essas parcelas têm juros
      </label>

      {comJuros && (
        <div>
          <label className="text-xs font-bold text-[#16181b]/70 mb-1 block">
            Juros ao mês (%)
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={jurosRaw}
            onChange={(e) => setJurosRaw(e.target.value)}
            className="w-full rounded-lg border border-[#16181b]/15 px-3 py-2.5 text-sm font-semibold text-[#16181b] focus:outline-none focus:border-[var(--theme-primary)]"
          />
        </div>
      )}

      {resultado && (
        <div className="rounded-xl bg-[color-mix(in_srgb,var(--theme-primary)_8%,transparent)] border border-[color-mix(in_srgb,var(--theme-primary)_20%,transparent)] p-4 mt-1">
          <div className="flex justify-between items-baseline mb-1.5">
            <span className="text-sm text-[#16181b]/70">Valor de cada parcela</span>
            <span className="text-xl font-extrabold text-[var(--theme-primary)]">
              {parcelas}x de {formatBRL(resultado.valorParcela)}
            </span>
          </div>
          <div className="flex justify-between text-sm text-[#16181b]/75">
            <span>Total pago no final</span>
            <span className="font-semibold">{formatBRL(resultado.total)}</span>
          </div>
          {resultado.jurosPago > 0 && (
            <div className="flex justify-between text-sm text-[#16181b]/75">
              <span>Quanto os juros somam</span>
              <span className="font-semibold text-red-600">
                +{formatBRL(resultado.jurosPago)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DescontoCalc() {
  const [deRaw, setDeRaw] = useState("");
  const [porRaw, setPorRaw] = useState("");

  const de = parseInput(deRaw);
  const por = parseInput(porRaw);

  const resultado = useMemo(() => {
    if (de <= 0 || por <= 0 || por >= de) return null;
    const economia = de - por;
    const percentual = (economia / de) * 100;
    return { economia, percentual };
  }, [de, por]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-xs font-bold text-[#16181b]/70 mb-1 block">
          Preço original (de)
        </label>
        <input
          type="text"
          inputMode="decimal"
          placeholder="Ex: 499,90"
          value={deRaw}
          onChange={(e) => setDeRaw(e.target.value)}
          className="w-full rounded-lg border border-[#16181b]/15 px-3 py-2.5 text-sm font-semibold text-[#16181b] focus:outline-none focus:border-[var(--theme-primary)]"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-[#16181b]/70 mb-1 block">
          Preço com desconto (por)
        </label>
        <input
          type="text"
          inputMode="decimal"
          placeholder="Ex: 349,90"
          value={porRaw}
          onChange={(e) => setPorRaw(e.target.value)}
          className="w-full rounded-lg border border-[#16181b]/15 px-3 py-2.5 text-sm font-semibold text-[#16181b] focus:outline-none focus:border-[var(--theme-primary)]"
        />
      </div>

      {resultado ? (
        <div className="rounded-xl bg-[color-mix(in_srgb,var(--theme-primary)_8%,transparent)] border border-[color-mix(in_srgb,var(--theme-primary)_20%,transparent)] p-4 mt-1">
          <div className="flex justify-between items-baseline mb-1.5">
            <span className="text-sm text-[#16181b]/70">Desconto real</span>
            <span className="text-xl font-extrabold text-[var(--theme-primary)]">
              {resultado.percentual.toFixed(0)}%
            </span>
          </div>
          <div className="flex justify-between text-sm text-[#16181b]/75">
            <span>Você economiza</span>
            <span className="font-semibold text-green-700">
              {formatBRL(resultado.economia)}
            </span>
          </div>
        </div>
      ) : (
        de > 0 && por > 0 && por >= de ? (
          <p className="text-xs text-red-600 font-medium">
            O preço com desconto precisa ser menor que o preço original.
          </p>
        ) : null
      )}
    </div>
  );
}
