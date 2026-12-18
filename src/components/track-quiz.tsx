"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { trackEvent } from "@/lib/analytics";

type QuizQuestion = { id: string; question: string; options: string[] };

export function TrackQuiz({ trackSlug, questions }: { trackSlug: string; questions: QuizQuestion[] }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean; certificateCode: string | null } | null>(null);

  async function submitQuiz() {
    setPending(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackSlug, answers }),
      });
      const payload = await response.json() as {
        error?: string;
        score?: number;
        total?: number;
        passed?: boolean;
        certificateCode?: string | null;
      };
      if (!response.ok || typeof payload.score !== "number" || typeof payload.total !== "number" || typeof payload.passed !== "boolean") {
        throw new Error(payload.error || "Unable to submit your assessment. Please try again.");
      }

      setResult({
        score: payload.score,
        total: payload.total,
        passed: payload.passed,
        certificateCode: payload.certificateCode ?? null,
      });
      if (payload.passed && payload.total > 0 && payload.score / payload.total >= 0.7) {
        confetti({
          particleCount: 110,
          spread: 78,
          startVelocity: 34,
          origin: { y: 0.68 },
          colors: ["#1F6BFF", "#38BDF8", "#F5C451"],
          disableForReducedMotion: true,
        });
      }
      trackEvent(payload.passed ? "track_quiz_passed" : "track_quiz_failed", {
        track_slug: trackSlug,
        score: payload.score,
        total: payload.total,
      });
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to submit your assessment. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (result) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 280, damping: 28 }} className={`mt-6 rounded-2xl border p-5 ${result.passed ? "border-emerald-300/25 bg-emerald-300/[.07]" : "border-amber-300/20 bg-amber-300/[.06]"}`}>
        <p className="text-lg font-semibold text-white">{result.passed ? "Assessment passed" : "Keep learning and try again"}</p>
        <p className="mt-2 text-sm text-slate-300">Score: {result.score}/{result.total} ({Math.round((result.score / result.total) * 100)}%). {result.passed ? "The next track is now unlocked." : "You need at least 70% to pass."}</p>
        {result.passed && <Link href={`/dashboard/${trackSlug}/certificate`} className="mt-4 inline-flex rounded-full bg-sky-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-200">View &amp; Download Certificate</Link>}
      </motion.div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  return (
    <div className="mt-6 space-y-5">
      {questions.map((question, questionIndex) => (
        <fieldset key={question.id} className="rounded-2xl border border-white/[.08] bg-slate-950/60 p-5">
          <legend className="px-1 text-sm font-semibold leading-6 text-white">{questionIndex + 1}. {question.question}</legend>
          <div className="mt-3 grid gap-2">
            {question.options.map((option, optionIndex) => (
              <label key={`${question.id}-${optionIndex}`} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${answers[question.id] === optionIndex ? "border-sky-300/50 bg-sky-300/[.08] text-white" : "border-white/[.06] text-slate-300 hover:border-white/15"}`}>
                <input
                  type="radio"
                  name={question.id}
                  value={optionIndex}
                  checked={answers[question.id] === optionIndex}
                  onChange={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                  className="mt-0.5 accent-sky-300"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-slate-400">{answeredCount} of {questions.length} answered</p>
        <button type="button" disabled={pending || answeredCount !== questions.length} onClick={submitQuiz} className="rounded-full bg-sky-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-50">
          {pending ? "Submitting…" : "Submit assessment"}
        </button>
      </div>
      {errorMessage && <p role="alert" className="text-sm text-rose-300">{errorMessage}</p>}
    </div>
  );
}
