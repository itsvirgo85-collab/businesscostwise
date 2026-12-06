"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Side = "llc" | "sole";

interface Question {
  id: string;
  text: string;
  options: { label: string; side: Side }[];
}

interface Props {
  minFormation: number;
  maxFormation: number;
}

/**
 * LLC vs sole proprietorship decision tool. Four questions, each answered
 * from the comparison on the page (liability, cost, paperwork, growth).
 * The recommendation follows the page's own guidance: liability worry and
 * growth plans point to an LLC; zero setup cost and minimal paperwork point
 * to a sole proprietorship. Educational only — not legal or tax advice.
 */
export default function LlcVsSoleDecisionTool({ minFormation, maxFormation }: Props) {
  const questions: Question[] = useMemo(
    () => [
      {
        id: "liability",
        text: "Could a business debt or claim put your personal savings at risk?",
        options: [
          {
            label: "Yes — I want my personal assets kept separate from business debts",
            side: "llc",
          },
          { label: "No — my work is very low-risk", side: "sole" },
        ],
      },
      {
        id: "cost",
        text: "What do you want to pay in state fees to set up?",
        options: [
          {
            label: `I can pay a state filing fee ($${minFormation}–$${maxFormation} depending on the state)`,
            side: "llc",
          },
          { label: "I want $0 in state setup fees", side: "sole" },
        ],
      },
      {
        id: "paperwork",
        text: "How much paperwork are you willing to handle?",
        options: [
          {
            label: "I'm fine with annual reports and keeping separate records",
            side: "llc",
          },
          { label: "I want the simplest setup possible", side: "sole" },
        ],
      },
      {
        id: "growth",
        text: "Where is the business heading?",
        options: [
          { label: "I may add partners, hire, or grow", side: "llc" },
          { label: "I'll stay solo and small", side: "sole" },
        ],
      },
    ],
    [minFormation, maxFormation],
  );

  const [answers, setAnswers] = useState<(Side | null)[]>([null, null, null, null]);
  const answered = answers.filter((a) => a !== null).length;
  const llcCount = answers.filter((a) => a === "llc").length;

  const result: "llc" | "sole" | "tie" | null =
    answered < 4 ? null : llcCount >= 3 ? "llc" : llcCount <= 1 ? "sole" : "tie";

  function choose(index: number, side: Side) {
    setAnswers((prev) => prev.map((a, i) => (i === index ? side : a)));
  }

  function reset() {
    setAnswers([null, null, null, null]);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <p className="text-sm font-medium text-slate-500">
        {answered < 4 ? `Question ${answered + 1} of 4 — answer all four for a recommendation` : "Your answers are in — here is the result"}
      </p>

      <div className="mt-4 space-y-6">
        {questions.map((q, qi) => (
          <div key={q.id}>
            <p className="font-semibold text-[#102A43]">
              {qi + 1}. {q.text}
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {q.options.map((opt) => {
                const selected = answers[qi] === opt.side;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => choose(qi, opt.side)}
                    aria-pressed={selected}
                    className={`rounded-lg border px-3 py-2.5 text-left text-sm leading-snug transition ${
                      selected
                        ? "border-[#1769AA] bg-[#1769AA] text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-[#1769AA]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {result && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
          {result === "llc" && (
            <>
              <p className="font-semibold text-[#102A43]">An LLC looks like the better fit for you.</p>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                Your answers point the same way the comparison above does: you want the liability
                separation, and you can accept the state filing fee and the paperwork that come
                with it. Check what an LLC costs in your state before you file.
              </p>
            </>
          )}
          {result === "sole" && (
            <>
              <p className="font-semibold text-[#102A43]">A sole proprietorship may be enough for now.</p>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                Your answers point to keeping things simple and free to start. Many owners begin
                here and convert to an LLC later, when revenue or risk grows.
              </p>
            </>
          )}
          {result === "tie" && (
            <>
              <p className="font-semibold text-[#102A43]">Either could work — liability is the deciding factor.</p>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                Your answers are split. If a single claim could reach your personal savings, the
                LLC&apos;s separation is worth the state filing fee. If your risk is genuinely low,
                a sole proprietorship keeps setup costs at $0 for now.
              </p>
            </>
          )}
          <p className="mt-3 text-sm">
            <Link href="/llc-cost-calculator" className="font-medium text-[#1769AA] hover:underline">
              Check what an LLC costs in your state →
            </Link>
            {" · "}
            <Link href="/how-to-form-an-llc" className="font-medium text-[#1769AA] hover:underline">
              How to form an LLC →
            </Link>
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
          >
            Start over
          </button>
        </div>
      )}

      <p className="mt-4 text-xs text-slate-500">
        This tool is educational, not legal or tax advice. Your situation may differ — talk to a
        qualified professional for advice specific to you.
      </p>
    </div>
  );
}
