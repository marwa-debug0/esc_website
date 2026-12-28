"use client";

import Link from "next/link";
import { useState } from "react";
import { QUIZ_QUESTIONS, QUIZ_SPORT_PITCH, scoreQuizAnswers } from "@/data/quiz-config";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TriangleBullet } from "@/components/ui/Marks";

export default function QuizPage() {
  const { pick } = useLanguage();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [shareMsg, setShareMsg] = useState("");

  const isDone = step >= QUIZ_QUESTIONS.length;
  const currentQ = QUIZ_QUESTIONS[step];
  const progressPct = Math.round(((isDone ? QUIZ_QUESTIONS.length : step) / QUIZ_QUESTIONS.length) * 100);

  const handleSelect = (optionId: string) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
    setShareMsg("");
  };

  const result = isDone ? scoreQuizAnswers(answers) : null;
  const topMeta = result ? SPORTS_META.find((s) => s.key === result.top) : null;
  const secondMeta = result ? SPORTS_META.find((s) => s.key === result.second) : null;

  const handleShare = async () => {
    if (!topMeta) return;
    const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/quiz` : "";
    const shareText = pick(
      `Mon match ESC : ${topMeta.name_fr} ! Fais le quiz sur`,
      `My ESC sport match: ${topMeta.name_en}! Take the quiz at`
    );

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "ESC Sport Quiz", text: shareText, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard below
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setShareMsg(pick("Lien copié !", "Link copied!"));
    } catch {
      setShareMsg(shareUrl);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={pick("QUIZ INTERACTIF • 5 QUESTIONS", "INTERACTIVE QUIZ • 5 QUESTIONS")}
        title={pick("Quel sport te va ?", "Which sport suits you?")}
        subtitle={pick(
          "Réponds à 5 questions rapides pour découvrir la discipline ESC qui correspond le mieux à ton style.",
          "Answer 5 quick questions to find the ESC sport that fits your style best."
        )}
        stamp="ENSIAS T3ICH"
      />

      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Progress bar */}
        <div className="mb-8 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[#A8A298]">
            <span>
              {isDone
                ? pick("Résultat prêt", "Result ready")
                : pick(`Question ${step + 1} sur ${QUIZ_QUESTIONS.length}`, `Question ${step + 1} of ${QUIZ_QUESTIONS.length}`)}
            </span>
            <span className="text-[#AF0305]">{progressPct}%</span>
          </div>
          <div className="h-2 w-full bg-[#151517]">
            <div
              className="h-full bg-[#AF0305] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {!isDone && currentQ ? (
          <div className="border-2 border-[#262523] bg-[#151517] p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6] sm:text-4xl">
              {pick(currentQ.prompt_fr, currentQ.prompt_en)}
            </h2>

            <div className="space-y-3">
              {currentQ.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelect(opt.id)}
                  className="flex w-full items-center justify-between border-2 border-[#262523] bg-[#0B0B0C] px-5 py-4 text-left text-sm font-semibold text-[#F3EFE6] transition-colors hover:border-[#AF0305] hover:bg-[#AF0305]/15"
                >
                  <span>{pick(opt.label_fr, opt.label_en)}</span>
                  <TriangleBullet className="h-2.5 w-2.5 shrink-0 rotate-90 text-[#AF0305]" />
                </button>
              ))}
            </div>

            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="text-xs font-bold uppercase tracking-wider text-[#A8A298] hover:text-[#F3EFE6]"
              >
                ← {pick("Question précédente", "Previous question")}
              </button>
            )}
          </div>
        ) : result && topMeta && secondMeta ? (
          <div className="space-y-6">
            {/* Top Match */}
            <div className="border-2 border-[#AF0305] bg-[#151517] p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <span className="bg-[#AF0305] px-3 py-1 font-display text-xs font-black tracking-widest uppercase text-white">
                  {pick("TON SPORT IDÉAL", "YOUR TOP MATCH")}
                </span>
                <SportMark sport={topMeta.key} className="h-10 w-10 text-[#AF0305]" />
              </div>

              <h2 className="font-display text-5xl font-black italic uppercase text-[#F3EFE6] sm:text-6xl">
                {pick(topMeta.name_fr, topMeta.name_en)}
              </h2>

              <p className="text-base leading-relaxed text-[#E6E1D6]/90">
                {pick(QUIZ_SPORT_PITCH[topMeta.key].fr, QUIZ_SPORT_PITCH[topMeta.key].en)}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/join?sport=${topMeta.key}`}
                  className="rounded-full bg-[#AF0305] px-6 py-3 font-display text-sm font-black uppercase tracking-wider text-white hover:bg-[#D61F22]"
                >
                  {pick("Rejoindre", "Join")} {pick(topMeta.name_fr, topMeta.name_en)} →
                </Link>
                <button
                  type="button"
                  onClick={handleShare}
                  className="rounded-full border border-[#F3EFE6]/40 px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305]"
                >
                  {pick("Partager", "Share")}
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-full border border-[#262523] px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#A8A298] hover:text-[#F3EFE6]"
                >
                  {pick("Recommencer", "Retake")}
                </button>
              </div>
              {shareMsg && <p className="text-xs font-semibold text-[#AF0305]">{shareMsg}</p>}
            </div>

            {/* Second Match */}
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#262523] bg-[#141416] p-5">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-widest text-[#A8A298]">
                  {pick("Tu pourrais aussi aimer", "You might also like")}
                </span>
                <div className="flex items-center gap-2 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                  <SportMark sport={secondMeta.key} className="h-5 w-5 text-[#AF0305]" />
                  <span>{pick(secondMeta.name_fr, secondMeta.name_en)}</span>
                </div>
              </div>
              <Link
                href={`/join?sport=${secondMeta.key}`}
                className="text-xs font-bold uppercase tracking-wider text-[#AF0305] hover:underline"
              >
                {pick("Découvrir →", "Check it out →")}
              </Link>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
