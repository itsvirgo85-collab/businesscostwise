"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { STATE_FEES, type StateFee } from "@/data/stateFees";
import { calculateLLCCost } from "@/lib/calculations";
import { mailFormationFeeDifference, type FilingMethod } from "@/lib/stateCost";
import {
  clampUserAmount,
  decodeCalculatorShareState,
  encodeCalculatorShareState,
  MAX_AGENT_COST_PER_YEAR,
  MAX_OPTIONAL_COST,
  type CalculatorShareState,
} from "@/lib/calculatorShare";

function parseUserAmount(value: string, max: number): number {
  if (value.trim() === "") return 0;
  return clampUserAmount(Number(value), max);
}

function formatMoney(amount: number): string {
  return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const DEFAULTS: CalculatorShareState = {
  stateSlug: "florida",
  years: 1,
  filingMethod: "online",
  includeRegisteredAgent: false,
  registeredAgentCost: 125,
  includeNameReservation: false,
  nameReservationCost: 25,
  expedited: false,
  expeditedCost: 50,
  includeDeferredInitialReport: false,
};

export default function LLCCostCalculator() {
  const verified = useMemo(() => STATE_FEES.filter((s) => s.status === "verified"), []);
  const [selectedSlug, setSelectedSlug] = useState(
    verified.some((s) => s.slug === DEFAULTS.stateSlug)
      ? DEFAULTS.stateSlug
      : verified[0]?.slug || ""
  );
  const [years, setYears] = useState<1 | 3 | 5>(DEFAULTS.years);
  const [filingMethod, setFilingMethod] = useState<FilingMethod>(DEFAULTS.filingMethod);
  const [includeRA, setIncludeRA] = useState(false);
  const [raCost, setRaCost] = useState(String(DEFAULTS.registeredAgentCost));
  const [includeNameRes, setIncludeNameRes] = useState(false);
  const [nameResCost, setNameResCost] = useState(String(DEFAULTS.nameReservationCost));
  const [includeDeferredInitialReport, setIncludeDeferredInitialReport] = useState(false);
  const [expedited, setExpedited] = useState(false);
  const [expeditedCost, setExpeditedCost] = useState(String(DEFAULTS.expeditedCost));
  const [copied, setCopied] = useState(false);
  const hydratedFromUrl = useRef(false);

  // Restore a shared result from the URL once, after mount, so the page
  // still prerenders statically. Invalid params fall back to defaults.
  useEffect(() => {
    const shared = decodeCalculatorShareState(
      window.location.search,
      new Set(verified.map((s) => s.slug)),
      { ...DEFAULTS, stateSlug: selectedSlug },
    );
    setSelectedSlug(shared.stateSlug);
    setYears(shared.years);
    setFilingMethod(shared.filingMethod);
    setIncludeRA(shared.includeRegisteredAgent);
    setRaCost(String(shared.registeredAgentCost));
    setIncludeNameRes(shared.includeNameReservation);
    setNameResCost(String(shared.nameReservationCost));
    setExpedited(shared.expedited);
    setExpeditedCost(String(shared.expeditedCost));
    setIncludeDeferredInitialReport(shared.includeDeferredInitialReport);
    hydratedFromUrl.current = true;
    // Run once on mount; verified/selectedSlug are the initial defaults.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shareState: CalculatorShareState = {
    stateSlug: selectedSlug,
    years,
    filingMethod,
    includeRegisteredAgent: includeRA,
    registeredAgentCost: parseUserAmount(raCost, MAX_AGENT_COST_PER_YEAR),
    includeNameReservation: includeNameRes,
    nameReservationCost: parseUserAmount(nameResCost, MAX_OPTIONAL_COST),
    expedited,
    expeditedCost: parseUserAmount(expeditedCost, MAX_OPTIONAL_COST),
    includeDeferredInitialReport,
  };
  const shareQuery = encodeCalculatorShareState(shareState);

  // Keep the address bar in sync so copying it also shares this result.
  useEffect(() => {
    if (!hydratedFromUrl.current) return;
    const url = `${window.location.pathname}?${shareQuery}`;
    window.history.replaceState(null, "", url);
  }, [shareQuery]);

  const state = useMemo(
    () => verified.find((s) => s.slug === selectedSlug) as StateFee,
    [selectedSlug, verified]
  );

  const result = useMemo(() => {
    if (!state) return null;
    return calculateLLCCost({
      state,
      years,
      filingMethod,
      includeRegisteredAgent: includeRA,
      registeredAgentCost: parseUserAmount(raCost, MAX_AGENT_COST_PER_YEAR),
      includeNameReservation: includeNameRes,
      nameReservationCost: parseUserAmount(nameResCost, MAX_OPTIONAL_COST),
      expedited,
      includeDeferredInitialReport,
      expeditedCost: parseUserAmount(expeditedCost, MAX_OPTIONAL_COST),
    });
  }, [state, years, filingMethod, includeRA, raCost, includeNameRes, nameResCost, includeDeferredInitialReport, expedited, expeditedCost]);

  if (!state || !result) {
    return <p className="text-slate-600">Loading calculator…</p>;
  }

  const recurring = years === 1 ? result.firstYearRecurring : result.multiYearRecurring;
  const mailDifference = mailFormationFeeDifference(state);
  const hasVerificationFlag = Boolean(state.verificationNote);

  async function copyShareLink() {
    const url = `${window.location.origin}${window.location.pathname}?${shareQuery}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard can be unavailable (permissions/insecure context); the
      // address bar already holds the same shareable URL.
      setCopied(false);
      window.prompt("Copy this link to share your result:", url);
    }
    window.setTimeout(() => setCopied(false), 2500);
  }

  const barSegments = [
    { label: "Formation", value: result.formationFee, className: "bg-[#a16207]" },
    { label: "Required with formation", value: result.requiredWithFormation, className: "bg-[#2E86AB]" },
    { label: "Recurring state fees", value: recurring, className: "bg-[#0f172a]" },
    {
      label: "Your optional amounts",
      value: result.registeredAgent + result.nameReservation + result.expedited + result.deferredInitialReport,
      className: "bg-amber-400",
    },
  ].filter((segment) => segment.value > 0);

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-2 space-y-5 rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-6 shadow-md">
        <h2 className="text-lg font-semibold text-[#0f172a]">Estimate your costs</h2>

        <div>
          <label htmlFor="llc-state" className="mb-1 block text-sm font-medium text-slate-700">State</label>
          <select
            id="llc-state"
            value={selectedSlug}
            onChange={(e) => { setSelectedSlug(e.target.value); setIncludeDeferredInitialReport(false); }}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base focus:border-[#a16207] focus:outline-none focus:ring-2 focus:ring-[#a16207]/40"
          >
            {verified.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.state} ({s.abbreviation})
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">
            All 50 states + DC, from the{" "}
            <Link href="/llc-fees-2027-dataset" className="text-[#a16207] hover:underline">
              2027 fee dataset
            </Link>{" "}
            checked 14 Dec 2026.
          </p>
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700" id="llc-method-label">Formation filing method</span>
          <div className="flex gap-2" role="group" aria-labelledby="llc-method-label">
            {([
              { value: "online", label: "Online" },
              { value: "mail", label: "By mail" },
            ] as const).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilingMethod(option.value)}
                aria-pressed={filingMethod === option.value}
                className={`min-h-[44px] flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                  filingMethod === option.value
                    ? "border-[#a16207] bg-[#a16207] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500" aria-live="polite">
            {mailDifference == null
              ? `No different mail formation fee is published in our verified data for ${state.state} — the same $${formatMoney(result.formationFeeOnline)} formation fee is used either way.`
              : mailDifference < 0
                ? `In ${state.state}, filing by mail is $${formatMoney(Math.abs(mailDifference))} cheaper: $${formatMoney(result.formationFeeMail ?? 0)} by mail vs $${formatMoney(result.formationFeeOnline)} online.`
                : `In ${state.state}, filing by mail costs $${formatMoney(mailDifference)} more: $${formatMoney(result.formationFeeMail ?? 0)} by mail vs $${formatMoney(result.formationFeeOnline)} online.`}
          </p>
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700" id="llc-period-label">Time period</span>
          <div className="flex gap-2" role="group" aria-labelledby="llc-period-label">
            {([1, 3, 5] as const).map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYears(y)}
                aria-pressed={years === y}
                className={`min-h-[44px] flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                  years === y
                    ? "border-[#a16207] bg-[#a16207] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                {y} year{y > 1 ? "s" : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          {state.deferredInitialReportFee != null && (
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={includeDeferredInitialReport} onChange={(e) => setIncludeDeferredInitialReport(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#a16207]" />
              <span className="text-sm text-slate-700">
                File Washington initial report separately within 120 days (+${state.deferredInitialReportFee})
                <span className="block text-xs text-slate-500">Leave unchecked if you file it together with formation, which has no additional fee.</span>
              </span>
            </label>
          )}
          <label className="flex items-start gap-3">
            <input type="checkbox" checked={includeRA} onChange={(e) => setIncludeRA(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#a16207]" />
            <span className="text-sm text-slate-700">
              Add a registered agent cost (your estimate)
              <span className="block text-xs text-slate-500">
                Optional and not a state fee — enter what you expect to pay. We do not recommend a provider.
                {state.formationIncludesRA && " Formation fee already includes the state agent designation."}
              </span>
            </span>
          </label>
          {includeRA && (
            <div className="ml-7">
              <label htmlFor="llc-agent-cost" className="mb-1 block text-xs text-slate-500">Your agent cost ($ per year)</label>
              <input
                id="llc-agent-cost"
                type="number"
                min={0}
                max={MAX_AGENT_COST_PER_YEAR}
                value={raCost}
                onChange={(e) => setRaCost(e.target.value)}
                onBlur={() => setRaCost(String(parseUserAmount(raCost, MAX_AGENT_COST_PER_YEAR)))}
                step="0.01"
                inputMode="decimal"
                className="min-h-[44px] w-32 rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-[#a16207] focus:outline-none focus:ring-2 focus:ring-[#a16207]/40"
              />
            </div>
          )}

          <label className="flex items-start gap-3">
            <input type="checkbox" checked={includeNameRes} onChange={(e) => setIncludeNameRes(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#a16207]" />
            <span className="text-sm text-slate-700">
              Name reservation (optional)
              {result.requiredWithFormationLabel?.toLowerCase().includes("name reservation") && (
                <span className="block text-xs text-slate-500">
                  {state.state} already requires a name reservation — it is counted in
                  &ldquo;Required with formation&rdquo;, so do not add it again here.
                </span>
              )}
            </span>
          </label>
          {includeNameRes && (
            <div className="ml-7">
              <label htmlFor="llc-name-res-cost" className="mb-1 block text-xs text-slate-500">Reservation fee ($)</label>
              <input id="llc-name-res-cost" type="number" min={0} max={MAX_OPTIONAL_COST} value={nameResCost} onChange={(e) => setNameResCost(e.target.value)} onBlur={() => setNameResCost(String(parseUserAmount(nameResCost, MAX_OPTIONAL_COST)))} step="0.01" inputMode="decimal" className="min-h-[44px] w-32 rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-[#a16207] focus:outline-none focus:ring-2 focus:ring-[#a16207]/40" />
            </div>
          )}

          <label className="flex items-start gap-3">
            <input type="checkbox" checked={expedited} onChange={(e) => setExpedited(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#a16207]" />
            <span className="text-sm text-slate-700">Expedited processing (if available)</span>
          </label>
          {expedited && (
            <div className="ml-7">
              <label htmlFor="llc-expedited-cost" className="mb-1 block text-xs text-slate-500">Expedite fee ($)</label>
              <input id="llc-expedited-cost" type="number" min={0} max={MAX_OPTIONAL_COST} value={expeditedCost} onChange={(e) => setExpeditedCost(e.target.value)} onBlur={() => setExpeditedCost(String(parseUserAmount(expeditedCost, MAX_OPTIONAL_COST)))} step="0.01" inputMode="decimal" className="min-h-[44px] w-32 rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-[#a16207] focus:outline-none focus:ring-2 focus:ring-[#a16207]/40" />
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={copyShareLink}
            className="w-full rounded-lg border border-[#a16207] px-3 py-2 text-sm font-medium text-[#a16207] transition hover:bg-amber-50 focus:outline-none focus:ring-1 focus:ring-[#a16207]"
          >
            {copied ? "Link copied ✓" : "Copy link to this result"}
          </button>
          <p className="mt-1 text-xs text-slate-500">
            The link encodes state, filing method, period and your optional amounts.
          </p>
        </div>
      </div>

      <div className="lg:col-span-3 space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#0f172a]">
              Your estimated cost — {state.state}, {filingMethod === "mail" ? "by mail" : "online"}
            </h2>
            {hasVerificationFlag ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                Verification flag — see note
              </span>
            ) : (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Source verified
              </span>
            )}
          </div>

          <p className="mt-4 text-4xl font-bold tracking-tight text-[#0f172a]">
            ${result.total.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-slate-500">
            {years}-year total: state filing fees + selected options (excludes legal, accounting, and local licenses)
          </p>

          {barSegments.length > 0 && result.total > 0 && (
            <div className="mt-4" aria-hidden="true">
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                {barSegments.map((segment) => (
                  <div
                    key={segment.label}
                    className={segment.className}
                    style={{ width: `${Math.max(1, (segment.value / result.total) * 100)}%` }}
                  />
                ))}
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                {barSegments.map((segment) => (
                  <li key={segment.label} className="flex items-center gap-1.5">
                    <span className={`inline-block h-2.5 w-2.5 rounded-sm ${segment.className}`} />
                    {segment.label} ${formatMoney(segment.value)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <dl className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-600">
                Formation / filing fee ({filingMethod === "mail" ? "by mail" : "online"})
              </dt>
              <dd className="font-medium">${formatMoney(result.formationFee)}</dd>
            </div>
            {result.requiredWithFormation > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">
                  Required with formation
                  {result.requiredWithFormationLabel && (
                    <span className="block text-xs text-slate-500">{result.requiredWithFormationLabel}</span>
                  )}
                </dt>
                <dd className="font-medium">${formatMoney(result.requiredWithFormation)}</dd>
              </div>
            )}
            {result.deferredInitialReport > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">Deferred initial report</dt>
                <dd className="font-medium">${formatMoney(result.deferredInitialReport)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-slate-600">Recurring / franchise fees ({years} yr)</dt>
              <dd className="font-medium">${formatMoney(recurring)}</dd>
            </div>
            {result.registeredAgent > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">
                  Registered agent — your estimate (${formatMoney(result.registeredAgentAnnualCost)}/yr × {years})
                </dt>
                <dd className="font-medium">${formatMoney(result.registeredAgent)}</dd>
              </div>
            )}
            {result.nameReservation > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">Name reservation (your amount)</dt>
                <dd className="font-medium">${formatMoney(result.nameReservation)}</dd>
              </div>
            )}
            {result.expedited > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">Expedited processing (your amount)</dt>
                <dd className="font-medium">${formatMoney(result.expedited)}</dd>
              </div>
            )}
          </dl>

          <div className="mt-6 overflow-x-auto rounded-lg border border-slate-100">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Total</th>
                  <th className="px-3 py-2 font-medium">First year</th>
                  <th className="px-3 py-2 font-medium">5 years</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-3 py-2 text-slate-600">State fees only</td>
                  <td className="px-3 py-2 font-medium">${formatMoney(result.firstYearStateFees)}</td>
                  <td className="px-3 py-2 font-medium">${formatMoney(result.fiveYearStateFees)}</td>
                </tr>
                {includeRA && (
                  <tr>
                    <td className="px-3 py-2 text-slate-600">
                      With your agent estimate (${formatMoney(result.registeredAgentAnnualCost)}/yr)
                    </td>
                    <td className="px-3 py-2 font-medium">${formatMoney(result.firstYearWithAgent)}</td>
                    <td className="px-3 py-2 font-medium">${formatMoney(result.fiveYearWithAgent)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            State-fee totals are minimums on the dataset methodology. Variable or conditional
            charges (income-, revenue- or net-worth-based taxes) are excluded — read the total
            with a &ldquo;+&rdquo; where the notes below say one may apply.
          </p>

          {recurring === 0 && state.annualFrequency === "biennial" && (
            <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              A biennial filing is required, but no payment falls within this selected estimate under the standard filing schedule. Check the state page for the exact due-date rule.
            </p>
          )}
          {recurring === 0 && state.annualFrequency === "none" && state.franchiseTax == null && (
            <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              No fixed recurring state charge is included in the verified dataset for this period. Separate taxes, local fees, publication, or conditional filings may still apply.
            </p>
          )}

          {result.notes.length > 0 && (
            <ul className="mt-4 space-y-1 border-t border-slate-100 pt-4 text-xs text-slate-600">
              {result.notes.map((n, i) => (
                <li key={i} className={n.startsWith("CONFLICT") ? "rounded bg-amber-50 px-2 py-1 text-amber-900" : undefined}>
                  • {n}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-medium">Official source</p>
          <p className="mt-0.5 h-5 w-5 shrink-0 accent-[#a16207]">
            Fees for {state.state} are linked to:{" "}
            <a href={state.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-700">
              {state.sourceName}
            </a>
            {state.additionalSources?.map((source) => (
              <span key={source.url}> · <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-700">{source.name}</a></span>
            ))}
            . Last verified: {state.verifiedAt}. Always confirm current amounts on the state website before filing.
          </p>
        </div>

        <p className="text-xs text-slate-500">
          This calculator is for educational estimation only. It does not include federal taxes, income taxes, local business licenses, publication costs (where required), attorney or accountant fees, or optional services beyond amounts you enter. Not legal or tax advice.
        </p>
      </div>
    </div>
  );
}
