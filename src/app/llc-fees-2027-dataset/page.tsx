import type { Metadata } from "next";
import Link from "next/link";
import { STATE_FEES } from "@/data/stateFees";
import {
  calculateFirstYearStateCost,
  calculateFiveYearStateCost,
} from "@/lib/stateCost";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = {
  title: {
    absolute: "LLC Fees by State 2027: Dataset, CSV & Change Log",
  },
  description:
    "LLC formation and annual fees for all 50 states + DC, checked against official state sources on 14 December 2026. Download the free CSV/JSON dataset with per-state source links and a 2026→2027 change log.",
  alternates: { canonical: "/llc-fees-2027-dataset" },
  openGraph: {
    title: "LLC Fees by State 2027: Dataset, CSV & Change Log",
    description:
      "LLC formation and annual fees for all 50 states + DC, checked against official state sources on 14 December 2026. Free CSV/JSON download with per-state source links.",
    type: "article",
    url: "/llc-fees-2027-dataset",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "LLC Fees by State 2027 — Verified Dataset",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LLC Fees by State 2027: Dataset, CSV & Change Log",
    description:
      "LLC formation and annual fees for all 50 states + DC, checked against official state sources on 14 December 2026. Free CSV/JSON download.",
    images: ["/twitter-image"],
  },
};

function money(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

export default function LlcFees2027DatasetPage() {
  // Every figure is derived from the verified state records (checked
  // 14 Dec 2026 for 2027 planning) — the same data as the CSV/JSON downloads.
  const rows = [...STATE_FEES]
    .sort((a, b) => a.state.localeCompare(b.state))
    .map((s) => ({
      fee: s,
      firstYear: calculateFirstYearStateCost(s),
      fiveYear: calculateFiveYearStateCost(s),
    }));
  const formationFees = rows.map((r) => r.fee.formationFee ?? 0);
  const firstYears = rows.map((r) => r.firstYear);
  const fiveYears = rows.map((r) => r.fiveYear);
  const byFiveYear = [...rows].sort((a, b) => a.fiveYear - b.fiveYear);
  const cheapestFive = byFiveYear.slice(0, 5);
  const priciestFive = [...byFiveYear].reverse().slice(0, 5);
  const flagged = rows.filter((r) => r.fee.verificationNote);

  const faqs = [
    {
      question: "How much does it cost to form an LLC in 2027?",
      answer: `State filing fees run ${money(Math.min(...formationFees))} (Montana) to ${money(Math.max(...formationFees))} (Massachusetts, online), median ${money(median(formationFees))}. Add required charges (for example Nevada's $350 initial list and business licence, Alabama's $25 name reservation) and the first year of report/minimum-tax fees: first-year state fees run ${money(Math.min(...firstYears))} to ${money(Math.max(...firstYears))}, median ${money(median(firstYears))}.`,
    },
    {
      question: "Which state has the lowest LLC fees over five years?",
      answer:
        "Missouri, at $45 in state fees over five years ($45 online formation, no annual report), followed by Arizona, Mississippi and New Mexico at $50. These are state fees only — they exclude a registered agent and any local licences.",
    },
    {
      question: "Why is California so expensive if formation is only $70?",
      answer:
        "The $800 annual LLC tax. Over five years California state fees total $3,730 even with the new $400 first-year tax for LLCs whose first taxable year begins in 2027–2029 (SB 122); the $20 biennial Statement of Information is a small part of that.",
    },
    {
      question: "Are these 2027 fees confirmed by every state?",
      answer:
        "No — and we label the difference. Figures were checked on 14 December 2026. Where a state has announced a 2027 change, the change log below gives the effective date; where it has not, the figure is the state's latest published fee. Three states (Indiana, New Mexico, West Virginia) carry a verification flag in the table where official pages were incomplete or inconsistent.",
    },
    {
      question: "Can I use this data on my own site?",
      answer:
        "Yes, free with attribution and a link to this page. Please keep the checked date with any figure you publish, and re-check before relying on it for a filing.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "LLC Fees by State 2027 — Verified Dataset",
    description:
      "Minimum state fees to form and keep a single-member LLC in all 50 states + DC, checked against official state sources on 14 December 2026 for 2027 planning.",
    url: "https://www.getllccostcalculator.com/llc-fees-2027-dataset",
    dateModified: "2026-12-14",
    distribution: [
      {
        "@type": "DataDownload",
        encodingFormat: "text/csv",
        contentUrl:
          "https://www.getllccostcalculator.com/data/llc-fees-2027-dataset.csv",
      },
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl:
          "https://www.getllccostcalculator.com/data/llc-fees-2027-dataset.json",
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqJsonLd faqs={faqs} />

      <Breadcrumbs
        items={[
          { name: "Home", item: "/" },
          { name: "LLC Costs by State", item: "/llc-cost-by-state" },
          { name: "2027 Fee Dataset", item: "/llc-fees-2027-dataset" },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
        LLC Fees by State 2027: Verified Dataset &amp; Change Log
      </h1>

      <p className="mt-4 max-w-3xl text-lg text-slate-600 leading-relaxed">
        <strong>Short answer:</strong> forming an LLC online in 2027 costs{" "}
        {money(Math.min(...formationFees))} to {money(Math.max(...formationFees))} in
        state filing fees depending on the state (median {money(median(formationFees))}).
        Including required charges and the first annual cycle of report and
        minimum-tax fees, first-year state fees run {money(Math.min(...firstYears))} to{" "}
        {money(Math.max(...firstYears))} (median {money(median(firstYears))}), and
        five-year state fees run {money(Math.min(...fiveYears))} to{" "}
        {money(Math.max(...fiveYears))} (median {money(median(fiveYears))}). Every figure
        was checked against the state&apos;s own Secretary of State, filing office or
        tax agency on <strong>14 December 2026</strong> — the source link is in the
        table and the downloadable dataset for every state.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href="/data/llc-fees-2027-dataset.csv"
          download
          className="rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1769AA]"
        >
          Download CSV (51 rows)
        </a>
        <a
          href="/data/llc-fees-2027-dataset.json"
          download
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          Download JSON (v2027.1)
        </a>
        <Link
          href="/llc-cost-calculator"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          Open the calculator
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">Dataset summary</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li>
            <strong>Cheapest to form (online):</strong> Montana $35, Kentucky $40,
            Arkansas and Missouri $45. Massachusetts is the most expensive at $520
            online ($500 by mail).
          </li>
          <li>
            <strong>Lowest five-year state fees:</strong>{" "}
            {cheapestFive
              .map((r) => `${r.fee.state} ${money(r.fiveYear)}`)
              .join(", ")}{" "}
            — states with no annual report fee or a $0 report.
          </li>
          <li>
            <strong>Highest five-year state fees:</strong>{" "}
            {priciestFive
              .map((r) => `${r.fee.state} ${money(r.fiveYear)}`)
              .join(", ")}
            . Recurring fees, not the formation fee, drive these totals.
          </li>
          <li>
            <strong>48 of 51 jurisdictions verified</strong> against official sources in
            this check; {flagged.length} are flagged in the table (
            {flagged.map((r) => r.fee.state).join(", ")}) where official pages were
            incomplete or inconsistent — we show the flag instead of guessing.
          </li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">
          LLC fees by state — 2027 planning table
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Minimum state fees for a single-member LLC formed online on 1 January 2027
          with on-time filings. Totals include required-with-formation charges and
          flat franchise/minimum taxes; variable taxes are noted in the dataset and
          excluded, so read totals as minimums. Checked 14 December 2026.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Formation (online)</th>
                <th className="px-4 py-3 font-medium">Required with formation</th>
                <th className="px-4 py-3 font-medium">Report fee</th>
                <th className="px-4 py-3 font-medium">Franchise / min tax</th>
                <th className="px-4 py-3 font-medium">First year</th>
                <th className="px-4 py-3 font-medium">5 years</th>
                <th className="px-4 py-3 font-medium">Official source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ fee: s, firstYear, fiveYear }) => (
                <tr key={s.slug}>
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/llc-cost-by-state/${s.slug}`}
                      className="text-[#1769AA] hover:underline"
                    >
                      {s.state}
                    </Link>
                    {s.verificationNote && (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900">
                        flagged
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{money(s.formationFee ?? 0)}</td>
                  <td className="px-4 py-3">
                    {s.requiredWithFormation
                      ? money(s.requiredWithFormation)
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {s.annualFrequency === "none"
                      ? "No report"
                      : `${money(s.annualFee ?? 0)} ${s.annualFrequency === "biennial" ? "biennial" : "annual"}`}
                  </td>
                  <td className="px-4 py-3">
                    {s.franchiseTax ? `${money(s.franchiseTax)}/yr` : "—"}
                  </td>
                  <td className="px-4 py-3 font-semibold">{money(firstYear)}</td>
                  <td className="px-4 py-3 font-semibold">{money(fiveYear)}</td>
                  <td className="px-4 py-3">
                    <a
                      href={s.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1769AA] hover:underline"
                    >
                      {s.sourceName}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {flagged.map(({ fee: s }) => (
          <p key={s.slug} className="mt-3 text-sm text-amber-900">
            <strong>{s.state} flag:</strong> {s.verificationNote}
          </p>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">Download the dataset</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li>
            <a href="/data/llc-fees-2027-dataset.csv" download className="text-[#1769AA] hover:underline">
              llc-fees-2027-dataset.csv
            </a>{" "}
            — 51 rows: formation fee (online and mail), required-with-formation
            charges, annual/biennial report fee and frequency, flat franchise/minimum
            tax, first-year and five-year minimum totals, official source URL, checked
            date and status.
          </li>
          <li>
            <a href="/data/llc-fees-2027-dataset.json" download className="text-[#1769AA] hover:underline">
              llc-fees-2027-dataset.json
            </a>{" "}
            — same data, versioned (v2027.1).
          </li>
          <li>
            Free to use with attribution and a link back to this page. Keep the checked
            date when you cite a figure — fees change.
          </li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">What changed for 2027</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li>
            <strong>California:</strong> first-year LLC annual tax drops from $800 to{" "}
            <strong>$400</strong> for LLCs whose first taxable year begins in 2027–2029
            (SB 122); $800 a year after that.
          </li>
          <li>
            <strong>Delaware:</strong> annual LLC tax is <strong>$400</strong> (up from
            $300, tax year 2026 onward; due 1 June 2027 for 2026). Formation fee $110.
          </li>
          <li>
            <strong>Louisiana:</strong> $125 formation / $35 annual report from 1
            October 2026. <strong>Kansas:</strong> formation cut to $85 online in
            February 2026.
          </li>
          <li>
            <strong>Montana:</strong> annual report fee waived ($0) for on-time 2027
            reports. <strong>Michigan:</strong> annual statement drops $25 → $15 after
            30 September 2027.
          </li>
          <li>
            <strong>Nebraska:</strong> biennial report is $28 online ($30 paper),
            confirmed in an official Secretary of State release.
          </li>
        </ul>
      </section>

      <section className="mt-10" id="methodology">
        <h2 className="text-xl font-semibold text-[#102A43]">
          Methodology &amp; sources
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700">
          Totals assume a single-member LLC formed online on 1 January 2027 with
          on-time filings, at minimum flat state fees. First-year totals include
          required-with-formation charges and the first annual cycle of
          report/minimum-tax fees; five-year totals include five annual cycles (two
          biennial payments, three in California including the initial Statement of
          Information; Rhode Island&apos;s annual report excludes the formation year).
          Registered-agent services, newspaper publication, local licences, expedited
          processing, late fees and income-based taxes are excluded — where a tax
          depends on income or assets, the dataset says so and the total is a
          minimum. Conditional charges that do not apply to every LLC (for example New
          York&apos;s IT-204-LL filing fee) are documented in the dataset and excluded
          from the minimum totals. Where a state has not published a 2027 schedule, we
          show its latest published fee and label it as such; we do not claim every
          2027 fee is confirmed. Full method:{" "}
          <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">
            Sources &amp; Methodology
          </Link>
          .
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">How to cite</h2>
        <p className="mt-3 max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
          “LLC state fees by state, checked 14 December 2026 against official state
          sources. Get LLC Cost Calculator, dataset v2027.1.” Link to this page so
          readers can see the checked date and any later updates.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">
          Frequently asked questions
        </h2>
        <div className="mt-6 space-y-4">
          {faqs.map((f, i) => (
            <details key={i} className="group rounded-xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer list-none font-semibold text-[#102A43]">
                <span className="flex items-center justify-between">
                  {f.question}
                  <span className="ml-4 text-slate-400 transition group-open:rotate-180">▼</span>
                </span>
              </summary>
              <p className="mt-3 text-slate-600 leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-[#102A43]">Related pages</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
              LLC Cost Calculator
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state" className="text-[#1769AA] hover:underline">
              LLC Cost by State
            </Link>
          </li>
          <li>
            <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Cheapest States to Form an LLC
            </Link>
          </li>
          <li>
            <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">
              Sources &amp; Methodology
            </Link>
          </li>
        </ul>
      </section>

      <p className="mt-10 text-xs leading-relaxed text-slate-500">
        Fee information only, checked 14 December 2026. Confirm the current amount on
        the official state source linked in the table before you file.
      </p>
    </div>
  );
}
