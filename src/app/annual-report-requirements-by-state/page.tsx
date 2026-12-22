import type { Metadata } from "next";
import Link from "next/link";
import { STATE_FEES } from "@/data/stateFees";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import AnnualReportCalculator from "@/components/calculators/AnnualReportCalculator";
import AnnualReportTable from "@/components/calculators/AnnualReportTable";

export const metadata: Metadata = {
  title: { absolute: "LLC Annual Fees by State 2027 — Annual Report Fee Calculator" },
  description:
    "LLC annual fees by state for all 50 states + DC: annual report fee, frequency, 5-year renewal total, $0 states and missed-deadline penalties.",
  alternates: { canonical: "/annual-report-requirements-by-state" },
  openGraph: {
    title: "LLC Annual Fees by State 2027 — Annual Report Fee Calculator",
    description:
      "LLC annual fees by state for all 50 states + DC: annual report fee, frequency, 5-year renewal total, $0 states and missed-deadline penalties.",
    type: "article",
    url: "/annual-report-requirements-by-state",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "LLC Annual Fees by State 2027 — Report Fees, $0 States & Deadlines",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LLC Annual Fees by State 2027 — Annual Report Fee Calculator",
    description:
      "LLC annual fees by state for all 50 states + DC: annual report fee, frequency, 5-year renewal total, $0 states and missed-deadline penalties.",
    images: ["/twitter-image"],
  },
};

export default function AnnualReportPage() {
  const verified = STATE_FEES.filter((s) => s.status === "verified");
  const delaware = verified.find((s) => s.slug === "delaware");
  const california = verified.find((s) => s.slug === "california");
  const zeroReportStates = verified
    .filter((s) => (s.annualFee ?? null) === 0 && (s.franchiseTax ?? 0) === 0)
    .map((s) => s.state);

  const noRecurring = verified.filter(
    (s) =>
      (s.annualFee == null || s.annualFee === 0) &&
      (s.franchiseTax == null || s.franchiseTax === 0)
  );

  const withFranchise = verified.filter((s) => (s.franchiseTax ?? 0) > 0);

  // Phase 2 push (15 Dec 2026): direct-answer stats computed from
  // stateFees.ts — never literals.
  const florida = verified.find((s) => s.slug === "florida");
  const illinois = verified.find((s) => s.slug === "illinois");
  const annualFeesSorted = verified
    .filter((s) => s.annualFrequency === "annual" && s.annualFee != null)
    .map((s) => s.annualFee as number)
    .sort((a, b) => a - b);
  const medianAnnualFee =
    annualFeesSorted.length === 0
      ? 0
      : annualFeesSorted.length % 2 === 1
        ? annualFeesSorted[Math.floor(annualFeesSorted.length / 2)]
        : (annualFeesSorted[annualFeesSorted.length / 2 - 1] +
            annualFeesSorted[annualFeesSorted.length / 2]) /
          2;
  const priciestAnnual = verified
    .filter((s) => s.annualFrequency === "annual" && s.annualFee != null)
    .sort((a, b) => (b.annualFee ?? 0) - (a.annualFee ?? 0))[0];

  const faqs = [
    {
      question: "What are LLC annual fees by state in 2027?",
      answer: `LLC annual fees by state run from $0 in ${noRecurring.length} jurisdictions (${noRecurring.map((s) => s.state).join(", ")}) to $${priciestAnnual?.annualFee} a year in ${priciestAnnual?.state} for the annual report itself, with a median annual report fee of $${medianAnnualFee} among states that charge one every year. Franchise/entity taxes sit on top in some states, such as $${california?.franchiseTax} a year in California and $${delaware?.franchiseTax} a year in Delaware. Formation fees are separate — see the LLC cost by state table for those.`,
    },
    {
      question: "Which state has the highest LLC annual fee?",
      answer: `${priciestAnnual?.state} has the highest annual report fee at $${priciestAnnual?.annualFee} a year. Counting franchise/entity taxes, California is the most expensive state to keep an LLC in, at $${california?.franchiseTax} a year in annual LLC tax plus a $${california?.annualFee} Statement of Information every two years. Check the table above for every state's fee and frequency.`,
    },
    {
      question: "What is an LLC annual report?",
      answer:
        "An annual report (sometimes called a statement of information, annual registration, or periodic report) is a filing most states require LLCs to submit to keep the entity in good standing. It usually updates the company’s address, registered agent, and officer or member information and is accompanied by a fee in many states.",
    },
    {
      question: "Do all states require annual reports for LLCs?",
      answer:
        "No. Requirements vary. Some states require annual filings, some biennial (every two years), and a smaller group currently charge little or nothing for the report itself. Always confirm the current rule for your formation state.",
    },
    {
      question: "Is a franchise tax the same as an annual report fee?",
      answer:
        "Not always. Some states charge a simple report fee. Others impose a franchise tax, privilege tax, or minimum tax that can be much larger. California’s $800 annual franchise tax is the best-known example of a recurring cost that goes well beyond a basic report fee.",
    },
    {
      question: "How can I stay on top of annual report deadlines?",
      answer:
        "Calendar the deadline as soon as you form the LLC. Keep your registered agent information current, and consider using a commercial registered agent service that tracks filing deadlines for you.",
    },
    {
      question: "How much does it cost to renew an LLC?",
      answer:
        "Renewing an LLC usually means filing the annual (or biennial) report and paying its fee. In our verified data the report fee runs from $0 to $520 per filing online — for example $50 in Virginia, $60 online in Georgia, $100 in Oregon, $350 a year in Nevada (the annual list plus the State Business License), and $520 online in Massachusetts. Some states add a franchise or entity tax on top, such as California's $800 annual tax. A few states have no report to renew at all. Check your state's page for the exact renewal cost.",
    },
    {
      question: "Do I still need to file a BOI report for my LLC?",
      answer:
        "No, if your LLC was formed in the US. FinCEN's final rule effective 14 August 2026 permanently exempts US-formed companies and US persons from beneficial ownership (BOI) reporting. Only companies formed under foreign law that register to do business in a US state still report — within 30 days of registration. New York's LLC Transparency Act (in effect from 1 January 2026) is a separate state disclosure for NY LLCs.",
    },
    {
      question: "How much does an LLC cost per year in ongoing state renewal fees?",
      answer:
        `Ongoing state renewal fees range from $0 a year in states like ${zeroReportStates.slice(0, 4).join(", ")} to $${delaware?.franchiseTax ?? 400} a year in Delaware and $${california?.franchiseTax ?? 800} a year in California. Many states charge between $25 and $150 a year or every two years to keep an LLC in good standing. Use the 51-state Annual Report Fee Calculator above to check your state's exact fee and 5-year renewal total.`,
    },
    {
      question: "Why did Delaware's annual LLC fee increase to $400 in 2026, and when is it due?",
      answer:
        `Under Delaware House Bill 400, the flat annual LLC tax rose from $300 to $${delaware?.franchiseTax ?? 400} a year starting with tax year 2026. Delaware LLCs file no annual report, but every active LLC must pay the $${delaware?.franchiseTax ?? 400} by June 1 each year, regardless of revenue. Missing the deadline triggers a $200 late penalty plus 1.5% monthly interest.`,
    },
    {
      question: "Which US states have a $0 annual report fee for LLCs?",
      answer:
        `Several states charge $0 in annual Secretary of State report fees, including ${zeroReportStates.join(", ")}. Some still require the filing itself even though the fee is $0. Even in $0-report states, budget for a registered agent if you have no physical street address in that state.`,
    },
    {
      question: "What are the California LLC annual fees?",
      answer:
        `California LLC annual fees are the $${california?.franchiseTax} annual LLC tax ($${california?.franchiseTaxFirstYear} in the first taxable year for LLCs whose first taxable year begins in 2027–2029, under SB 122), plus a $${california?.annualFee} Statement of Information every two years. Additional income-based LLC fees can apply at higher California-source income and are not included in the fixed-fee estimate. See the California state page for year-one and 5-year totals.`,
    },
    {
      question: "What are the Florida LLC annual fees?",
      answer:
        `The Florida LLC annual fee is the $${florida?.annualFee} annual report, due each year to keep the LLC active. A late annual report adds a $400 penalty, so file on time. See the Florida state page for formation, year-one and 5-year totals.`,
    },
    {
      question: "What are the Illinois LLC annual fees?",
      answer:
        `The Illinois LLC annual fee is the $${illinois?.annualFee} annual report, due each year in the anniversary month of formation. See the Illinois state page for formation, year-one and 5-year totals.`,
    },
    {
      question: "What happens operationally if I miss a US state annual report deadline?",
      answer:
        "Missing an annual report deadline triggers an automatic state late penalty — from $25 plus interest in Arkansas to $400 in Florida and $200 plus 1.5% monthly interest in Delaware. If left unpaid, the Secretary of State marks the LLC “Delinquent” or “Administratively Dissolved,” and restoring good standing requires a reinstatement filing plus all back-owed annual fees.",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <FaqJsonLd faqs={faqs} />
      <Breadcrumbs
        items={[
          { name: "Home", item: "/" },
          { name: "Guides", item: "/guides" },
          { name: "How Much Does It Cost", item: "/how-much-does-it-cost-to-start-an-llc" },
          { name: "Annual Reports", item: "/annual-report-requirements-by-state" },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
        LLC Annual Fees by State (2027)
      </h1>

      <p className="mt-4 text-lg text-slate-600 leading-relaxed">
        <strong>Short answer:</strong> Most U.S. states require LLCs to file an annual or biennial report and pay a fee. A smaller group of states currently charge little or nothing for the report itself. Some states also impose franchise or privilege taxes that can be much larger than the report fee. This page groups states by frequency and highlights material recurring taxes.
      </p>

      <p className="mt-4 text-slate-700 leading-relaxed">
        <strong>Direct answer:</strong> LLC annual fees by state run from $0 in{" "}
        {noRecurring.length} jurisdictions to ${priciestAnnual?.annualFee} a
        year in {priciestAnnual?.state} for the annual report itself, with a
        median annual report fee of ${medianAnnualFee} among states that charge
        one every year. Franchise/entity taxes sit on top in some states —
        ${california?.franchiseTax} a year in California and $
        {delaware?.franchiseTax} a year in Delaware. Compare every figure in
        the{" "}
        <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
          2027 fee dataset
        </Link>{" "}
        or price a full total with the{" "}
        <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
          LLC cost calculator
        </Link>
        .
      </p>

      <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Always verify.</strong> Rules and fees change. Some states still require a filing even when the fee is $0. Confirm deadlines and current amounts on the official Secretary of State (or equivalent) website before relying on any figure.
      </div>

      <p className="mt-4 text-sm text-slate-500">
        <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">
          How we source and verify fees →
        </Link>
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/llc-cost-calculator"
          className="rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1769AA]"
        >
          Free Cost Calculator
        </Link>
        <Link
          href="/hidden-costs-of-forming-an-llc"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          Hidden costs
        </Link>
      </div>

      <section className="mt-8 rounded-2xl border border-[#1769AA]/30 bg-blue-50/60 p-6">
        <h2 className="text-2xl font-bold text-[#102A43]">
          States with no (or $0) recurring report fee
        </h2>
        <p className="mt-2 text-slate-700">
          {noRecurring.length} of the 51 jurisdictions charge $0 in recurring
          state report fees in verified data — including New Mexico, Arizona
          and Ohio. Some of these states may still require the filing itself,
          or other taxes, even when the report fee is $0.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {noRecurring.map((s) => (
            <Link
              key={s.slug}
              href={`/llc-cost-by-state/${s.slug}`}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-[#102A43] transition hover:border-[#1769AA] hover:text-[#1769AA]"
            >
              {s.state}
            </Link>
          ))}
          {noRecurring.length === 0 && (
            <p className="col-span-full text-sm text-slate-500">
              Check individual state pages for the latest verified status.
            </p>
          )}
        </div>
      </section>

      <div className="mt-8">
        <AnnualReportCalculator />
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">
          All 51 jurisdictions — report fee, frequency &amp; 5-year renewal
        </h2>
        <p className="mt-2 text-slate-600">
          Search or filter by filing frequency. The 5-year renewal total is the
          recurring state cost over five years (formation fee excluded).
        </p>
        <div className="mt-6">
          <AnnualReportTable />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">Franchise & privilege taxes</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Several states impose a franchise tax, privilege tax, or minimum tax that can be much larger than the report fee itself. California’s $800 annual franchise tax is the most widely discussed example. Always read the notes on the individual state page and confirm on the official tax or Secretary of State site.
        </p>
        {withFranchise.length > 0 && (
          <ul className="mt-4 space-y-1 text-sm">
            {withFranchise.slice(0, 8).map((s) => (
              <li key={s.slug}>
                <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                  {s.state}
                </Link>
                {" "}— franchise/privilege noted at ${s.franchiseTax}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">Why deadlines matter</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Failure to file required reports on time can result in late fees, loss of good standing, and eventual administrative dissolution of the LLC. Restoring good standing usually costs more than filing on time. Calendar the deadline and keep your registered agent information current.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          For a broader view of ongoing costs beyond the report fee, see{" "}
          <Link href="/hidden-costs-of-forming-an-llc" className="text-[#1769AA] hover:underline">
            Hidden Costs of Forming an LLC
          </Link>
          .
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">Frequently asked questions</h2>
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
        <h2 className="text-lg font-semibold text-[#102A43]">Related tools & guides</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
              LLC Cost Calculator
            </Link>
            {" "}— project multi-year totals including report fees
          </li>
          <li>
            <Link href="/hidden-costs-of-forming-an-llc" className="text-[#1769AA] hover:underline">
              Hidden Costs of Forming an LLC
            </Link>
          </li>
          <li>
            <Link href="/how-much-does-it-cost-to-start-an-llc" className="text-[#1769AA] hover:underline">
              How Much Does It Cost to Start an LLC?
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state" className="text-[#1769AA] hover:underline">
              Full Costs by State table
            </Link>
          </li>
          <li>
            <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Cheapest States to Form an LLC
            </Link>
          </li>
          <li>
            <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
              2027 LLC Fee Dataset (all 51 jurisdictions)
            </Link>
          </li>
          <li>
            Popular state pages:{" "}
            <Link href="/llc-cost-by-state/ohio" className="text-[#1769AA] hover:underline">Ohio</Link>,{" "}
            <Link href="/llc-cost-by-state/florida" className="text-[#1769AA] hover:underline">Florida</Link>,{" "}
            <Link href="/llc-cost-by-state/texas" className="text-[#1769AA] hover:underline">Texas</Link>,{" "}
            <Link href="/llc-cost-by-state/california" className="text-[#1769AA] hover:underline">California</Link>,{" "}
            <Link href="/llc-cost-by-state/illinois" className="text-[#1769AA] hover:underline">Illinois</Link>,{" "}
            <Link href="/llc-cost-by-state/georgia" className="text-[#1769AA] hover:underline">Georgia</Link>,{" "}
            <Link href="/llc-cost-by-state/delaware" className="text-[#1769AA] hover:underline">Delaware</Link>
          </li>
          <li>
            <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">
              Sources & Methodology
            </Link>
          </li>
        </ul>
      </section>

      <p className="mt-10 text-xs leading-relaxed text-slate-500">
        Educational resource only. Not legal or tax advice. Verify every fee and deadline on the official state website. This site is not affiliated with any government agency.
      </p>
    </div>
  );
}
