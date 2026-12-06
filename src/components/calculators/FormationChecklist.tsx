"use client";

import { useState } from "react";

/**
 * Interactive 7-step formation checklist (Rankify how-to-form rebuild,
 * 6 Dec 2026). Real client-side state: ticking a step updates the progress
 * bar and the "X of 7 done" count, and the state lives in the component
 * while the page is open. The step titles come from the page's own `steps`
 * array (passed as props), so the checklist cannot drift from the guide
 * or from the HowTo JSON-LD, which is built from the same array.
 */
export default function FormationChecklist({
  steps,
}: {
  steps: { title: string }[];
}) {
  const [done, setDone] = useState<boolean[]>(steps.map(() => false));
  const completed = done.filter(Boolean).length;
  const percent = Math.round((completed / steps.length) * 100);

  const toggle = (index: number) => {
    setDone((prev) => prev.map((value, i) => (i === index ? !value : value)));
  };

  const reset = () => setDone(steps.map(() => false));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-[#102A43]">
          How to start an LLC: your 7-step checklist
        </h3>
        <span className="text-sm font-semibold text-[#1769AA]" aria-live="polite">
          {completed} of {steps.length} done
        </span>
      </div>

      <div
        className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Formation checklist progress"
      >
        <div
          className="h-full rounded-full bg-[#1769AA] transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ol className="mt-5 space-y-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className={`flex gap-3 rounded-xl border p-4 transition ${
              done[index]
                ? "border-emerald-200 bg-emerald-50"
                : "border-slate-200 bg-white"
            }`}
          >
            <input
              type="checkbox"
              id={`form-step-${index + 1}`}
              checked={done[index]}
              onChange={() => toggle(index)}
              className="mt-1 h-5 w-5 shrink-0 accent-[#1769AA]"
            />
            <div className="flex-1">
              <label
                htmlFor={`form-step-${index + 1}`}
                className="cursor-pointer"
              >
                <span
                  className={`block text-sm font-semibold ${
                    done[index] ? "text-emerald-900 line-through" : "text-[#102A43]"
                  }`}
                >
                  Step {index + 1}: {step.title}
                </span>
              </label>
              <a
                href={`#step-${index + 1}`}
                className="mt-1 inline-block text-sm font-medium text-[#1769AA] hover:underline"
              >
                See step details ↓
              </a>
            </div>
          </li>
        ))}
      </ol>

      {completed > 0 && (
        <button
          type="button"
          onClick={reset}
          className="mt-4 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Reset checklist
        </button>
      )}

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Tick each step off as you complete it — your progress is tracked in
        your browser on this page. Informational only; confirm each step with
        your Secretary of State.
      </p>
    </div>
  );
}
