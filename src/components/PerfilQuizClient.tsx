"use client";

import { useState } from "react";
import Link from "next/link";
import { QUIZ_QUESTIONS, QUIZ_PROFILES, computeQuizResult } from "@/lib/perfil-quiz";
import { CATEGORY_LABELS, type CategoryKey } from "@/lib/categories";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import { ArrowRightIcon } from "@/components/icons";

export default function PerfilQuizClient() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<CategoryKey[]>([]);

  const total = QUIZ_QUESTIONS.length;
  const finished = step >= total;

  function handleAnswer(category: CategoryKey) {
    const next = [...answers, category];
    setAnswers(next);
    setStep(step + 1);
  }

  function restart() {
    setAnswers([]);
    setStep(0);
  }

  if (finished) {
    const resultCategory = computeQuizResult(answers);
    const profile = QUIZ_PROFILES[resultCategory];
    const categoryLabel = CATEGORY_LABELS[resultCategory];
    const shareText = `${profile.fraseCompartilhar} Seu perfil é "${profile.title}". Faça o seu também: https://clickbaixo.com.br/perfil-de-compras`;

    return (
      <div className="guide-card rounded-2xl p-6 sm:p-8 max-w-xl mx-auto text-center">
        <span className="inline-block text-xs font-bold uppercase tracking-wide text-[var(--theme-primary)] mb-2">
          Seu resultado
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] mb-3">
          {profile.title}
        </h2>
        <p className="text-[#16181b]/85 text-sm sm:text-base leading-relaxed mb-5">
          {profile.blurb}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-5">
          <Link
            href={`/categoria/${resultCategory}`}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] transition-colors"
          >
            Ver ofertas de {categoryLabel}
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
          <ShareWhatsApp text={shareText} />
        </div>
        <button
          onClick={restart}
          className="text-[#16181b]/60 hover:text-[#16181b] text-xs font-medium underline underline-offset-2"
        >
          Fazer o teste de novo
        </button>
      </div>
    );
  }

  const question = QUIZ_QUESTIONS[step];

  return (
    <div className="guide-card rounded-2xl p-6 sm:p-8 max-w-xl mx-auto">
      <div className="flex items-center gap-2 mb-5">
        {QUIZ_QUESTIONS.map((q, i) => (
          <div
            key={q.id}
            className="h-1.5 flex-1 rounded-full"
            style={{
              background:
                i < step
                  ? "var(--theme-primary)"
                  : i === step
                    ? "color-mix(in srgb, var(--theme-primary) 40%, transparent)"
                    : "rgba(22,24,27,0.1)",
            }}
          />
        ))}
      </div>
      <span className="text-xs font-bold uppercase tracking-wide text-[#16181b]/50 mb-1.5 block">
        Pergunta {step + 1} de {total}
      </span>
      <h2 className="text-lg sm:text-xl font-extrabold text-[#16181b] mb-5">
        {question.prompt}
      </h2>
      <div className="flex flex-col gap-2.5">
        {question.options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => handleAnswer(opt.category)}
            className="text-left rounded-xl border border-[#16181b]/10 px-4 py-3 text-sm sm:text-base font-medium text-[#16181b] hover:border-[var(--theme-primary)] hover:bg-[color-mix(in_srgb,var(--theme-primary)_6%,transparent)] transition-colors"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
