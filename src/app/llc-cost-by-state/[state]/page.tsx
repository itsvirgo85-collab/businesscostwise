import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStateBySlug, getVerifiedStates } from "@/data/stateFees";
import { STATE_HIGHLIGHTS } from "@/data/stateHighlights";
import { calculateFirstYearStateCost, calculateFiveYearStateCost, calculateRecurringStateFees } from "@/lib/stateCost";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import YearOneVsFiveYearCalculator from "@/components/calculators/YearOneVsFiveYearCalculator";
import RelatedCalculators from "@/components/calculators/RelatedCalculators";

type Props = { params: Promise<{ state: string }> };

export async function generateStaticParams() {
  return getVerifiedStates().map((s) => ({ state: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state: slug } = await params;
  const s = getStateBySlug(slug);
  if (!s || s.status !== "verified") return { title: "State not found", robots: { index: false } };

  const displayName = s.slug === "district-of-columbia" ? "District of Columbia" : s.state;
  const feeText =
    s.formationFee != null ? `$${s.formationFee} formation fee` : "formation costs";

  const description = `How much does it cost to form an LLC in ${displayName}? ${feeText}, recurring fees, renewal costs and 5-year totals, with official government source links.`;
  // District of Columbia's 20-character name pushes the full text over 164
  // chars, so long names get the shorter variant (still 150–164 chars).
  const shortDescription = `How much does it cost to form an LLC in ${displayName}? ${feeText}, recurring fees, 5-year totals, with official government source links.`;

  return {
    title: { absolute: `LLC Cost in ${displayName} 2027 — $${s.formationFee} Formation Fee & Annual Fees` },
    description: description.length <= 164 ? description : shortDescription,
    alternates: { canonical: `/llc-cost-by-state/${s.slug}` },
    openGraph: {
      title: `LLC Cost in ${displayName} — Filing & Annual Fees`,
      description: `Official ${displayName} LLC formation and recurring costs with government source links.`,
      type: "article",
      url: `/llc-cost-by-state/${s.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `LLC Cost in ${displayName} — Filing & Annual Fees`,
      description: `Official ${displayName} LLC formation and recurring costs with government source links.`,
      },
  };
}

export default async function StateCostPage({ params }: Props) {
  const { state: slug } = await params;
  const s = getStateBySlug(slug);
  if (!s || s.status !== "verified") notFound();

  const yearlyApprox = calculateRecurringStateFees(s, 5) / 5;
  const fiveYear = calculateFiveYearStateCost(s);
  const firstYearStateCost = calculateFirstYearStateCost(s);
  const delawareFee = getStateBySlug("delaware")!;
  const newMexicoFee = getStateBySlug("new-mexico")!;

  const verifiedSorted = [...getVerifiedStates()].sort((a, b) => a.state.localeCompare(b.state));
  const currentIndex = verifiedSorted.findIndex((item) => item.slug === s.slug);
  const prevState = verifiedSorted[(currentIndex - 1 + verifiedSorted.length) % verifiedSorted.length];
  const nextState = verifiedSorted[(currentIndex + 1) % verifiedSorted.length];

  const formationPosition =
    s.formationFee != null && s.formationFee <= 50
      ? "among the lowest in the country"
      : s.formationFee != null && s.formationFee >= 300
        ? "among the highest in the country"
        : "in the middle of the national range";
  const recurringSummary =
    s.annualFrequency === "annual"
      ? s.annualFee != null
        ? `a $${s.annualFee} annual report`
        : "an annual report"
      : s.annualFrequency === "biennial"
        ? s.annualFee != null
          ? `a $${s.annualFee} biennial report`
          : "a biennial report"
        : s.franchiseTax != null
          ? `a $${s.franchiseTax} annual franchise/entity tax and no annual report`
          : "no recurring filing fee";
  const costProfile =
    s.formationFee != null
      ? `Cost profile: ${s.state} charges a $${s.formationFee} formation fee, ${formationPosition} (national formation fees run $35–$520 online), with ${recurringSummary}. The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}.`
      : `Cost profile: ${s.state} has ${recurringSummary}. The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}.`;

  const annualReportAnswer =
    s.annualFrequency === "annual"
      ? s.annualFee != null
        ? `Yes. ${s.state} requires a $${s.annualFee} annual report.`
        : `Yes. ${s.state} requires an annual report.`
      : s.annualFrequency === "biennial"
        ? s.annualFee != null
          ? `Yes. ${s.state} requires a $${s.annualFee} biennial report.`
          : `Yes. ${s.state} requires a biennial report.`
        : s.franchiseTax != null
          ? `No annual report is required, but a $${s.franchiseTax} annual franchise/entity tax applies.`
          : `No. ${s.state} does not require an annual report and has no recurring filing fee.`;

  const renewalAnswer =
    s.slug === "nevada"
      ? `Renewing an LLC in Nevada costs $350 a year — the $150 Annual List of Managers or Members plus the $200 State Business License renewal. Both are due by the last day of the anniversary month of formation. Late renewal can add penalties, so file before the deadline.`
      : s.annualFrequency === "annual"
        ? s.annualFee != null && s.annualFee > 0
          ? `Renewing an LLC in ${s.state} costs $${s.annualFee} — that is the annual report renewal fee, due each year to keep the LLC in good standing.${s.franchiseTax != null ? ` A separate $${s.franchiseTax} annual franchise/entity tax also applies.` : ""} Late renewal can add penalties, so file before the state deadline.`
          : `The annual report renewal itself has a $0 filing fee in ${s.state} in our verified data. A separate franchise or entity tax may still apply depending on revenue or tax election, so confirm the current renewal rules on the official state website.`
        : s.annualFrequency === "biennial"
          ? s.annualFee != null && s.annualFee > 0
            ? `Renewing an LLC in ${s.state} costs $${s.annualFee} every two years — that is the biennial report renewal fee.${s.franchiseTax != null ? ` A separate $${s.franchiseTax} annual franchise/entity tax also applies.` : ""} Late renewal can add penalties, so file before the state deadline.`
            : `The biennial report renewal itself has a $0 filing fee in ${s.state} in our verified data. A separate franchise or entity tax may still apply, so confirm the current renewal rules on the official state website.`
          : s.franchiseTax != null
            ? `There is no annual report to renew in ${s.state}, but keeping the LLC in good standing still costs $${s.franchiseTax} a year — the annual franchise/entity tax.`
            : `There is no fixed renewal filing fee for an LLC in ${s.state} in our verified data — no annual report is required and no recurring filing fee is listed. Other taxes or local fees may still apply, so confirm the current rules on the official state website.`;

  const faqs = [
    {
      question: `How much does it cost to form an LLC in ${s.state}?`,
      answer:
        s.formationFee != null
          ? `The verified state formation filing fee for ${s.state} is $${s.formationFee}. Recurring report fees or franchise taxes may apply after formation. Confirm the current amount on the official state website before filing.`
          : `Formation fee data for ${s.state} should be confirmed on the official state website. Recurring report fees or franchise taxes may also apply.`,
    },
    {
      question: `What is the estimated 5-year cost of an LLC in ${s.state}?`,
      answer:
        s.formationFee != null
          ? `The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()} — a $${s.formationFee} formation fee plus $${Math.round(calculateRecurringStateFees(s, 5)).toLocaleString()} in recurring fees over five years.`
          : `The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}. Confirm the current figures on the official state website before filing.`,
    },
    {
      question: `Does ${s.state} require an annual report?`,
      answer: annualReportAnswer,
    },
    {
      question: `How much does it cost to renew an LLC in ${s.state}?`,
      answer: renewalAnswer,
    },
    ...(s.slug === "wyoming"
      ? [
          {
            question: "What does a Wyoming LLC cost calculator show for a Wyoming LLC?",
            answer: `A Wyoming LLC costs $${s.formationFee} to form plus $${s.annualFee} a year, so $${Math.round(firstYearStateCost)} in year one and $${Math.round(fiveYear)} over five years in state fees alone, counting five annual payments. With a $125-a-year registered agent, the totals become $${Math.round(firstYearStateCost) + 125} in year one and $${Math.round(fiveYear) + 625} over five years. Compare the three low-cost states in the table below.`,
          },
        ]
      : []),
    ...(s.slug === "florida"
      ? [
          {
            question: "What is the cost for llc in florida?",
            answer: `Florida costs $${s.formationFee} to form and $${s.annualFee} a year for the annual report, so $${firstYearStateCost} in year one and about $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone. A late annual report adds a $400 penalty, so file on time. Use the calculator above for your exact year-one and five-year totals.`,
          },
        ]
      : []),
    ...(s.slug === "nebraska"
      ? [
          {
            question: "How to form an LLC in Nebraska?",
            answer: `File a Certificate of Organization with the Nebraska Secretary of State for $${s.formationFee} online ($110 in office). Then file a $${s.annualFee} biennial report in the first odd-numbered year after formation, and every other odd-numbered year after that. Publication requirements may also apply in Nebraska. Use the calculator above for your year-one and five-year totals.`,
          },
        ]
      : []),
    ...(s.slug === "new-jersey"
      ? [
          {
            question: "How to form an LLC in NJ?",
            answer: `File a Certificate of Formation with the New Jersey Division of Revenue for $${s.formationFee}, then file a $${s.annualFee} annual report each year, due on the last day of your formation month. The state fees total $${Math.round(firstYearStateCost)} in year one and $${Math.round(fiveYear)} over five years. Use the calculator above for your exact year-one and five-year totals.`,
          },
        ]
      : []),
    ...(s.slug === "texas"
      ? [
          {
            question: "How much does a Series LLC cost in Texas?",
            answer:
              "A Series LLC in Texas costs the same $300 state filing fee as a regular Texas LLC for the Certificate of Formation. A protected series is created in the company agreement with no extra state filing, while a registered series is filed separately with the Secretary of State for a further $300. Confirm the current fees on the official state website before filing.",
          },
        ]
      : []),
    ...(s.slug === "new-york"
      ? [
          {
            question: "How much does a PLLC cost in New York?",
            answer:
              "A PLLC (professional LLC) in New York costs $200 to file its Articles of Organization — the same state filing fee as a regular New York LLC. PLLCs are only for licensed professionals, need approval from the relevant licensing authority, and must still complete the newspaper publication requirement, which varies by county and is often the largest cost. Confirm the current requirements on the official state website.",
          },
        ]
      : []),
    ...(s.slug === "nevada"
      ? [
          {
            question: "How much does an LLC cost in Las Vegas?",
            answer:
              "There is no separate Las Vegas LLC cost. Las Vegas is a city in Nevada, so an LLC formed there pays the Nevada state fees — a $425 typical initial cost ($75 Articles of Organization, $150 initial list and $200 State Business License) and $350 a year to renew. A separate City of Las Vegas business license may also be required, with fees that vary by business type; confirm with the city before budgeting.",
          },
        ]
      : []),
  ];

  const variableMeasured = [
    ...(s.formationFee != null
      ? [{ "@type": "PropertyValue", name: "Formation fee", value: s.formationFee }]
      : []),
    ...(s.annualFee != null
      ? [{ "@type": "PropertyValue", name: "Annual/report fee", value: s.annualFee }]
      : []),
    ...(s.franchiseTax != null
      ? [{ "@type": "PropertyValue", name: "Franchise/entity tax", value: s.franchiseTax }]
      : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `LLC Cost in ${s.state}`,
    description: `Educational overview of official LLC formation and recurring fees for ${s.state}.`,
    mainEntity: {
      "@type": "Dataset",
      name: `${s.state} LLC Fees`,
      description: `Formation fee, annual/biennial report fee, and franchise tax data for ${s.state} LLCs.`,
      variableMeasured,
    },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqJsonLd faqs={faqs} />

      <Breadcrumbs
        items={[
          { name: "Home", item: "/" },
          { name: "LLC Costs by State", item: "/llc-cost-by-state" },
          { name: s.state, item: `/llc-cost-by-state/${s.slug}` },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43]">
        LLC Cost in {s.state} (2027)
      </h1>

      <p className="mt-3 text-slate-600 leading-relaxed">
        Educational summary of published formation and recurring fees for a domestic LLC in {s.state}. Figures are linked to the primary government source and marked with the verification date. Always re-check the current schedule before filing.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/llc-cost-calculator"
          className="inline-flex min-h-[48px] items-center rounded-lg bg-[#102A43] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1769AA]"
        >
          Open calculator
        </Link>
        <Link
          href="/how-to-form-an-llc"
          className="inline-flex min-h-[48px] items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          How to form an LLC
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Formation fee</p>
          <p className="mt-1 text-3xl font-bold text-[#102A43]">
            {s.formationFee != null ? `$${s.formationFee}` : "Not verified"}
          </p>
          <p className="mt-1 text-xs text-slate-500">One-time state filing (online)</p>
          {s.requiredWithFormation != null && s.requiredWithFormation > 0 && (
            <p className="mt-2 text-sm font-semibold text-[#102A43]">
              + ${s.requiredWithFormation}{" "}
              <span className="text-xs font-normal text-slate-500">
                required with formation — {s.requiredWithFormationLabel}
              </span>
            </p>
          )}
          {s.formationFeeMail != null && (
            <p className="mt-1 text-xs text-slate-500">
              By mail/paper: ${s.formationFeeMail}
            </p>
          )}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Recurring state obligations
          </p>
          <div className="mt-2 space-y-2 text-sm font-semibold text-[#102A43]">
            {s.annualFrequency !== "none" && (
              <p>
                {s.annualFee != null ? `$${s.annualFee}` : "Variable / not included"}
                <span className="ml-2 text-xs font-normal text-slate-500">
                  {s.recurringFeeLabel ??
                    (s.annualFrequency === "biennial" ? "Biennial filing" : "Annual filing")}
                </span>
              </p>
            )}
            {s.franchiseTax != null && s.franchiseTax > 0 && (
              <p>
                ${s.franchiseTax}/year
                <span className="ml-2 text-xs font-normal text-slate-500">
                  Franchise / entity tax minimum or fixed amount
                </span>
              </p>
            )}
            {s.annualFrequency === "none" && !s.franchiseTax && (
              <p>No fixed recurring filing fee listed</p>
            )}
          </div>
        </div>
      </div>

      {s.franchiseTax != null && s.franchiseTax > 0 && (
        <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
          <strong>Franchise / privilege tax:</strong> ${s.franchiseTax}
          {s.slug === "california" &&
            " a year — reduced to $400 in the first taxable year for LLCs whose first taxable year begins in 2027–2029 (SB 122); totals here assume a 2027 formation"}
        </div>
      )}

      {s.verificationNote && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Verification flag:</strong> {s.verificationNote}
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">Estimated multi-year state cost</h2>
        <p className="mt-2 text-sm text-slate-600">
          Approximate total of formation fee + recurring state charges. The annualized figure divides the five-year recurring charges by five; actual filing dates depend on the formation date and state deadlines. Does not include registered agent, publication, local licenses, or professional fees.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Horizon</th>
                <th className="px-4 py-3 font-medium">Est. state cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3">Year 1 (formation + recurring)</td>
                <td className="px-4 py-3 font-semibold">
                  ${Math.round(firstYearStateCost).toLocaleString()}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3">Average recurring cost per year (5-year estimate)</td>
                <td className="px-4 py-3 font-semibold">${Math.round(yearlyApprox)}</td>
              </tr>
              <tr>
                <td className="px-4 py-3">Est. 5-year total</td>
                <td className="px-4 py-3 font-semibold">
                  ${Math.round(fiveYear).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-8">
        <YearOneVsFiveYearCalculator defaultStateSlug={s.slug} compact />
      </div>

      {slug === "wyoming" && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-[#102A43]">
            Wyoming LLC cost calculator — Wyoming vs Delaware vs New Mexico
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Wyoming costs ${s.formationFee} to form plus ${s.annualFee} a year
            (the $60 minimum annual report license tax). The table compares the
            three lowest-cost states in state fees alone, and with a $125-a-year
            registered agent. Five-year totals count five recurring payments.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">State</th>
                  <th className="px-4 py-3 font-medium">Formation</th>
                  <th className="px-4 py-3 font-medium">Recurring / year</th>
                  <th className="px-4 py-3 font-medium">Year 1 (state only)</th>
                  <th className="px-4 py-3 font-medium">5-year (state only)</th>
                  <th className="px-4 py-3 font-medium">Year 1 with agent</th>
                  <th className="px-4 py-3 font-medium">5-year with agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-3 font-semibold">Wyoming</td>
                  <td className="px-4 py-3">${s.formationFee}</td>
                  <td className="px-4 py-3">${s.annualFee}</td>
                  <td className="px-4 py-3">${Math.round(firstYearStateCost).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold">${Math.round(fiveYear).toLocaleString()}</td>
                  <td className="px-4 py-3">${Math.round(firstYearStateCost) + 125}</td>
                  <td className="px-4 py-3 font-semibold">${Math.round(fiveYear) + 625}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold">New Mexico</td>
                  <td className="px-4 py-3">${newMexicoFee.formationFee}</td>
                  <td className="px-4 py-3">$0</td>
                  <td className="px-4 py-3">
                    ${Math.round(calculateFirstYearStateCost(newMexicoFee)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Math.round(calculateFiveYearStateCost(newMexicoFee)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    ${Math.round(calculateFirstYearStateCost(newMexicoFee)) + 125}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Math.round(calculateFiveYearStateCost(newMexicoFee)) + 625}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold">Delaware</td>
                  <td className="px-4 py-3">${delawareFee.formationFee}</td>
                  <td className="px-4 py-3">${delawareFee.franchiseTax}</td>
                  <td className="px-4 py-3">
                    ${Math.round(calculateFirstYearStateCost(delawareFee)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Math.round(calculateFiveYearStateCost(delawareFee)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    ${Math.round(calculateFirstYearStateCost(delawareFee)) + 125}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Math.round(calculateFiveYearStateCost(delawareFee)) + 625}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-slate-600">
            Delaware&apos;s recurring figure is its ${delawareFee.franchiseTax}{" "}
            yearly LLC tax — Delaware LLCs file no annual report. New Mexico has
            no annual report fee. Founders outside the US can price the same
            three states in their home currency with the{" "}
            <Link href="/tools/non-resident-llc-cost-calculator?state=wyoming" className="text-[#1769AA] hover:underline">
              Non-Resident LLC Cost Calculator
            </Link>
            .
          </p>
        </section>
      )}

      {s.notes && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-[#102A43]">Important notes for {s.state}</h2>
          <p className="mt-2 text-sm text-slate-700 leading-relaxed">{s.notes}</p>
          {STATE_HIGHLIGHTS[s.slug] && (
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">{STATE_HIGHLIGHTS[s.slug]}</p>
          )}
        </section>
      )}

      <p className="mt-4 text-sm text-slate-700 leading-relaxed">{costProfile}</p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">
          LLC renewal cost in {s.state}
        </h2>
        <p className="mt-2 text-sm text-slate-700 leading-relaxed">{renewalAnswer}</p>
        <p className="mt-2 text-sm">
          See the full comparison on{" "}
          <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
            Annual Report Requirements by State
          </Link>
          .
        </p>
      </section>

      <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-medium">Official source</p>
        <p className="mt-1">
          <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
            {s.sourceName}
          </a>
          {s.additionalSources?.map((source) => (
            <span key={source.url}>
              {" "}·{" "}
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline">
                {source.name}
              </a>
            </span>
          ))}
          {" · "}Verified {s.verifiedAt}. Always re-check the current fee schedule before filing or budgeting.
        </p>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">What else can affect total cost?</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          <li className="flex gap-2">
            <span className="text-[#1769AA]">•</span>
            <span>
              <strong>Registered agent</strong> — required in every state. Some owners serve as their own agent if they have a qualifying in-state address; commercial services are optional and typically charged separately.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-[#1769AA]">•</span>
            <span>
              <strong>Publication</strong> — required in a few states and can add cost in year one.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-[#1769AA]">•</span>
            <span>
              <strong>Local licenses</strong> — city or county business licenses are separate from state formation fees.
            </span>
          </li>
        </ul>
        <p className="mt-3 text-sm">
          See the overview on{" "}
          <Link href="/hidden-costs-of-forming-an-llc" className="text-[#1769AA] hover:underline">
            Hidden Costs of Forming an LLC
          </Link>
          .
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">Frequently asked questions</h2>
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

      <RelatedCalculators stateName={s.state} />

      <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-[#102A43]">Related educational pages</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
              LLC Cost Calculator
            </Link>
          </li>
          <li>
            <Link href="/how-to-form-an-llc" className="text-[#1769AA] hover:underline">
              How to Form an LLC
            </Link>
          </li>
          <li>
            <Link href="/how-much-does-it-cost-to-start-an-llc" className="text-[#1769AA] hover:underline">
              How Much Does It Cost to Start an LLC?
            </Link>
          </li>
          <li>
            <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Cheapest States to Form an LLC
            </Link>
          </li>
          <li>
            <Link href="/most-expensive-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Most Expensive States
            </Link>
          </li>
          <li>
            <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
              Annual Report Requirements by State
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state" className="text-[#1769AA] hover:underline">
              All states comparison table
            </Link>
          </li>
          <li>
            <Link href={`/llc-cost-by-state/${prevState.slug}`} className="text-[#1769AA] hover:underline">
              ← Previous state: {prevState.state}
            </Link>
          </li>
          <li>
            <Link href={`/llc-cost-by-state/${nextState.slug}`} className="text-[#1769AA] hover:underline">
              Next state: {nextState.state} →
            </Link>
          </li>
        </ul>
      </section>

      <p className="mt-10 text-xs leading-relaxed text-slate-500">
        Educational information only. Not legal, tax, or financial advice. State fees and rules change; confirm every figure on the official {s.sourceName} website before filing or making decisions. This site is not affiliated with any government agency.
      </p>
    </div>
  );
}
