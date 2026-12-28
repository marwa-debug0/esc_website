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

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (optionId: string) => {
    setSelectedId(optionId);
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }));
    setTimeout(() => {
      setSelectedId(null);
      setStep((s) => s + 1);
    }, 180);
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
        eyebrow={pick(`QUIZ D'ORIENTATION • ${QUIZ_QUESTIONS.length} QUESTIONS`, `SPORT MATCHER • ${QUIZ_QUESTIONS.length} QUESTIONS`)}
        title={pick("Quel sport te va ?", "Which sport suits you?")}
        subtitle={pick(
          "Réponds à ces questions sur ton style de jeu, tes disponibilités et tes objectifs pour trouver la discipline ESC la plus adaptée.",
          "Answer these focused questions about your play style, availability, and goals to find your best ESC discipline."
        )}
      />

      <section className="px-5 py-12 sm:px-10 sm:py-16">
        <div className="mx-auto max-w-3xl">
        {/* Progress bar */}
        <div className="mb-8 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.2em] text-[#F4F0E8]/70">
            <span>
              {isDone
                ? pick("Profil complété", "Profile complete")
                : pick(`Question ${step + 1} sur ${QUIZ_QUESTIONS.length}`, `Question ${step + 1} of ${QUIZ_QUESTIONS.length}`)}
            </span>
            <span className="font-anton text-base text-[#E02722]">{progressPct}%</span>
          </div>
          <div className="flex gap-1.5">
            {QUIZ_QUESTIONS.map((q, i) => (
              <div
                key={q.id}
                className={`h-2 flex-1 rounded-full transition-colors duration-300 ${
                  i < step || isDone
                    ? "bg-[#E02722]"
                    : i === step
                      ? "bg-[#F4F0E8]"
                      : "bg-[#F4F0E8]/15"
                }`}
              />
            ))}
          </div>
        </div>

        {!isDone && currentQ ? (
          <div className="rounded-[12px] border-2 border-[#E02722]/60 bg-[#14181D] p-6 sm:p-10 space-y-7 shadow-[8px_8px_0_#E02722]">
            <div className="space-y-2">
              <span className="font-display text-xs font-black uppercase tracking-[0.22em] text-[#E02722]">
                0{step + 1} / 0{QUIZ_QUESTIONS.length}
              </span>
              <h2 className="font-anton text-3xl uppercase leading-[0.95] text-[#F4F0E8] sm:text-5xl">
                {pick(currentQ.prompt_fr, currentQ.prompt_en)}
              </h2>
            </div>

            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                const isPicked = selectedId === opt.id || answers[currentQ.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelect(opt.id)}
                    className={`group flex w-full items-center justify-between gap-4 rounded-[10px] border-2 px-5 py-4 text-left text-sm font-semibold transition-all sm:text-base ${
                      isPicked
                        ? "border-[#E02722] bg-[#E02722] text-[#F4F0E8] scale-[1.01]"
                        : "border-[#F4F0E8]/15 bg-[#0C1013] text-[#F4F0E8] hover:border-[#E02722] hover:bg-[#E02722]/15"
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-anton text-sm ${
                          isPicked
                            ? "bg-[#0C1013] text-[#F4F0E8]"
                            : "bg-[#14181D] text-[#E02722] group-hover:bg-[#E02722] group-hover:text-[#F4F0E8]"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{pick(opt.label_fr, opt.label_en)}</span>
                    </span>
                    <TriangleBullet
                      className={`h-2.5 w-2.5 shrink-0 rotate-90 ${
                        isPicked ? "text-[#F4F0E8]" : "text-[#E02722]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="font-display text-xs font-extrabold uppercase tracking-[0.18em] text-[#F4F0E8]/65 hover:text-[#E02722]"
              >
                ← {pick("Question précédente", "Previous question")}
              </button>
            )}
          </div>
        ) : result && topMeta && secondMeta ? (
          <div className="space-y-6">
            {/* Top Match */}
            <div className="rounded-[12px] border-2 border-[#E02722] bg-[#14181D] p-6 sm:p-10 space-y-5 shadow-[8px_8px_0_#E02722]">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#E02722] px-3.5 py-1 font-display text-xs font-black tracking-widest uppercase text-[#F4F0E8]">
                  {pick("TON SPORT IDÉAL", "YOUR TOP MATCH")}
                </span>
                <SportMark sport={topMeta.key} className="h-12 w-12 text-[#E02722]" />
              </div>

              <h2 className="font-anton text-5xl uppercase leading-none text-[#F4F0E8] sm:text-7xl">
                {pick(topMeta.name_fr, topMeta.name_en)}
              </h2>

              <p className="text-base leading-relaxed text-[#F4F0E8]/85">
                {pick(QUIZ_SPORT_PITCH[topMeta.key].fr, QUIZ_SPORT_PITCH[topMeta.key].en)}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/join?sport=${topMeta.key}`}
                  className="rounded-full bg-[#E02722] px-7 py-3 font-display text-sm font-black uppercase tracking-wider text-[#F4F0E8] hover:bg-[#F4F0E8] hover:text-[#0C1013]"
                >
                  {pick("Rejoindre", "Join")} {pick(topMeta.name_fr, topMeta.name_en)} →
                </Link>
                <button
                  type="button"
                  onClick={handleShare}
                  className="rounded-full border-2 border-[#F4F0E8]/40 px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#F4F0E8] hover:border-[#E02722]"
                >
                  {pick("Partager", "Share")}
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-full border border-[#F4F0E8]/20 px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#F4F0E8]/70 hover:text-[#F4F0E8]"
                >
                  {pick("Recommencer", "Retake")}
                </button>
              </div>
              {shareMsg && <p className="text-xs font-semibold text-[#E02722]">{shareMsg}</p>}
            </div>

            {/* Second Match */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[#F4F0E8]/15 bg-[#14181D] p-5">
              <div className="space-y-1">
                <span className="font-display text-xs font-bold uppercase tracking-widest text-[#F4F0E8]/60">
                  {pick("Tu pourrais aussi aimer", "You might also like")}
                </span>
                <div className="flex items-center gap-2.5 font-anton text-3xl uppercase text-[#F4F0E8]">
                  <SportMark sport={secondMeta.key} className="h-7 w-7 text-[#E02722]" />
                  <span>{pick(secondMeta.name_fr, secondMeta.name_en)}</span>
                </div>
              </div>
              <Link
                href={`/join?sport=${secondMeta.key}`}
                className="rounded-full border border-[#E02722] px-4 py-2 font-display text-xs font-black uppercase tracking-wider text-[#E02722] hover:bg-[#E02722] hover:text-[#F4F0E8]"
              >
                {pick("Découvrir →", "Check it out →")}
              </Link>
            </div>
          </div>
        ) : null}
        </div>
      </section>
    </div>
  );
}
