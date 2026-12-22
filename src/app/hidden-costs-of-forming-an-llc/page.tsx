import type { Metadata } from "next";
import Link from "next/link";
import { STATE_FEES } from "@/data/stateFees";
import { calculateFiveYearStateCost, calculateRecurringStateFees } from "@/lib/stateCost";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import HiddenCostEstimator from "@/components/calculators/HiddenCostEstimator";

export const metadata: Metadata = {
  title: { absolute: "Hidden Costs of Forming an LLC (2027 Calculator & Breakdown)" },
  description:
    "The filing fee is only the start: annual reports, franchise taxes, publication, and agent fees can add hundreds a year. See the real Year-1 cost by state.",
  alternates: { canonical: "/hidden-costs-of-forming-an-llc" },
  openGraph: {
    title: "Hidden Costs of Forming an LLC (2027 Calculator & Breakdown)",
    description:
      "The filing fee is only the start: annual reports, franchise taxes, publication, and agent fees can add hundreds a year. See the real Year-1 cost by state.",
    type: "article",
    url: "/hidden-costs-of-forming-an-llc",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Hidden Costs of Forming an LLC (2027 Calculator & Breakdown)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hidden Costs of Forming an LLC (2027 Calculator & Breakdown)",
    description:
      "The filing fee is only the start: annual reports, franchise taxes, publication, and agent fees can add hundreds a year. See the real Year-1 cost by state.",
    images: ["/twitter-image"],
  },
};

export default function HiddenCostsPage() {
  const verified = STATE_FEES.filter((s) => s.status === "verified");
  const newMexico = verified.find((s) => s.slug === "new-mexico");
  const wyoming = verified.find((s) => s.slug === "wyoming");
  const delaware = verified.find((s) => s.slug === "delaware");
  const california = verified.find((s) => s.slug === "california");

  // Phase 3 push (15 Dec 2026): direct-answer figures computed from the
  // verified dataset — no fee literal is hardcoded here.
  const formationFees = verified
    .map((s) => s.formationFee)
    .filter((f): f is number => f != null)
    .sort((a, b) => a - b);
  const medianFormation = formationFees[Math.floor(formationFees.length / 2)];
  const minFormation = formationFees[0];
  const maxFormation = formationFees[formationFees.length - 1];
  const fiveYearTotals = verified
    .map((s) => calculateFiveYearStateCost(s))
    .sort((a, b) => a - b);
  const medianFiveYear = fiveYearTotals[Math.floor(fiveYearTotals.length / 2)];
  const yearlyRecurring = verified
    .map((s) => calculateRecurringStateFees(s, 5) / 5)
    .sort((a, b) => a - b);
  const medianYearlyRecurring = yearlyRecurring[Math.floor(yearlyRecurring.length / 2)];
  const statesOver200Yearly = yearlyRecurring.filter((y) => y >= 200).length;

  const highRecurring = verified
    .map((s) => {
      let yearly = 0;
      if (s.annualFrequency === "annual") {
        yearly = (s.annualFee ?? 0) + (s.franchiseTax ?? 0);
      } else if (s.annualFrequency === "biennial") {
        yearly = (s.annualFee ?? 0) / 2;
      } else if (s.annualFrequency === "none") {
        yearly = (s.franchiseTax ?? 0);
      }
      if (s.slug === "california") yearly = (s.franchiseTax ?? 800) + (s.annualFee ?? 0);
      return { ...s, yearly };
    })
    .filter((s) => s.yearly >= 200)
    .sort((a, b) => b.yearly - a.yearly)
    .slice(0, 12);

  const faqs = [
    {
      question: "What are the hidden costs of forming an LLC?",
      answer: `Beyond the formation filing fee (median $${medianFormation} across all 50 states + DC, ranging $${minFormation}–$${maxFormation} online), the hidden costs are recurring annual or biennial report fees, franchise or privilege taxes, registered agent fees if you hire one, newspaper publication in a few states, and local business licenses. In our verified 2027 data the median LLC costs about $${Math.round(medianFiveYear).toLocaleString()} in state fees over five years — far more than the one-time filing fee alone.`,
    },
    {
      question: "How much do hidden LLC costs add per year?",
      answer: `It depends on the state. The median recurring state charge is about $${Math.round(medianYearlyRecurring)} a year, but ${statesOver200Yearly} states average $200 or more a year in report fees and franchise taxes, and California's $${california?.franchiseTax} annual LLC tax is the largest single recurring charge. A commercial registered agent, if you hire one, typically adds $50–$300 a year on top. Compare your state on the LLC annual fees by state page.`,
    },
    {
      question: "What are the most common hidden costs of an LLC?",
      answer:
        "The most common ones are annual or biennial report fees, franchise or privilege taxes, registered agent fees, and (in a few states) newspaper publication requirements. Local business licenses and optional expedited processing also add cost.",
    },
    {
      question: "Why is California considered expensive for LLCs?",
      answer: `California has a relatively modest $${california?.formationFee} formation fee, but it imposes a $${california?.franchiseTax} annual LLC tax on most LLCs regardless of income ($${california?.franchiseTaxFirstYear} in the first taxable year for LLCs whose first taxable year begins in 2027–2029). That recurring cost makes long-term ownership more expensive than in many other states.`,
    },
    {
      question: "Do all states require annual reports?",
      answer:
        "No. Requirements vary. Some states have annual reports, some biennial, and a few have little or no ongoing report fee for many LLCs. Always check the specific rules for your formation state.",
    },
    {
      question: "Is a registered agent required?",
      answer:
        "Yes. Every state requires an LLC to maintain a registered agent with a physical address in that state. You can often serve as your own agent if you qualify, or hire a commercial service (typically $50–$300 per year).",
    },
    {
      question: "Which states require newspaper publication?",
      answer:
        "A small number of states have publication requirements. New York is the most expensive and best-known example. Arizona and Nebraska can also require publication in certain situations. These are usually one-time costs.",
    },
    {
      question: "Can I avoid hidden costs by forming in a cheap state?",
      answer:
        "Forming in a low-fee state can reduce state-level costs, but if you operate in another state you may need to register as a foreign LLC there, which adds extra fees and compliance. For most small businesses the home state is simplest.",
    },
    {
      question: "How much does a business license cost for an LLC?",
      answer:
        "There is no single price for a business license. Most states do not charge one general business license fee; city and county licenses vary by location and business type, so check with the local licensing office. Nevada is an exception, with a $200 State Business License each year. A business license is separate from the LLC formation fee and is easy to miss when budgeting.",
    },
    {
      question: "Does the LLC filing fee cover the full cost of doing business?",
      answer:
        "No. The filing fee only creates the LLC with the state. The full cost of doing business also includes recurring report and franchise-tax fees, local business licenses, state and local taxes, rent, payroll and any industry permits. There is no single cost-of-doing-business figure — the filing fee is just the first line item.",
    },
    {
      question: "What business license does my LLC need?",
      answer:
        "Only nine jurisdictions have a general state-level business license: Alabama, Alaska, Delaware, District of Columbia, Hawaii, Nevada, Tennessee, Washington, and West Virginia. Everywhere else, licensing is city and county level — plus industry-specific permits (food, construction, childcare, and so on). Budget for licences separately from the LLC formation fee, and check with your city and county licensing office.",
    },
    {
      question: "Why do online LLC formation packages cost several hundred dollars when state filing fees start at $35?",
      answer:
        `Secretaries of State charge only the mandatory filing fee — $${newMexico?.formationFee ?? 50} in New Mexico, $${wyoming?.formationFee ?? 100} in Wyoming, $${delaware?.formationFee ?? 110} in Delaware. Formation agencies add hundreds of dollars in optional markups for rush processing, operating agreement templates, compliance alerts, and EIN filing, which the IRS offers free. Use the Hidden Cost Estimator above to compare government-only vs. add-on totals.`,
    },
    {
      question: "Is a Certificate of Good Standing or certified copy required when forming an LLC?",
      answer:
        "No — neither document is required to form an LLC, yet many formation checkouts pre-select them for $50 to $150 extra. When you need one later for a bank account or registering in another state, order it directly from the state portal for $10 to $50. Check your state's official fee schedule before paying an agency markup.",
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
          { name: "Hidden Costs", item: "/hidden-costs-of-forming-an-llc" },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
        Hidden Costs of Forming an LLC in 2027
      </h1>

      <p className="mt-4 text-lg text-slate-600 leading-relaxed">
        <strong>Short answer:</strong> The state formation fee is only the first number most people see. The real multi-year cost of an LLC often includes annual or biennial reports, franchise or privilege taxes, publication requirements, registered agent services, and local licenses. This page outlines the common categories so you can budget more accurately.
      </p>

      <p className="mt-4 text-slate-700 leading-relaxed">
        <strong>Direct answer (2027 data):</strong> the median formation fee
        is ${medianFormation} (range ${minFormation}–${maxFormation} online),
        but the median LLC pays about $
        {Math.round(medianFiveYear).toLocaleString()} in state fees over five
        years once recurring report fees and franchise taxes are counted — and{" "}
        {statesOver200Yearly} states average $200 or more a year in recurring
        state charges alone. Price your own state with the{" "}
        <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
          LLC cost calculator
        </Link>
        , compare recurring charges on the{" "}
        <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
          LLC annual fees by state
        </Link>{" "}
        page, or download the{" "}
        <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
          2027 fee dataset
        </Link>
        .
      </p>

      <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Educational only.</strong> Fees and requirements change. Always confirm current amounts and rules on the official state website before filing or budgeting.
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
          href="/how-much-does-it-cost-to-start-an-llc"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          Full cost overview
        </Link>
      </div>

      <div className="mt-8">
        <HiddenCostEstimator />
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">1. Annual / Biennial Report Fees</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Most states require an annual or biennial report (sometimes called a statement of information or annual registration). The fee can be $0 in a few states and several hundred dollars in others. Missing the deadline often triggers late penalties and, eventually, administrative dissolution. If you are winding a business down instead, see what closing costs with the{" "}
          <Link href="/tools/llc-dissolution-cost-calculator" className="text-[#1769AA] hover:underline">
            LLC Dissolution Cost Calculator
          </Link>
          .
        </p>
        <p className="mt-3 text-slate-700">
          See the full overview on our{" "}
          <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
            Annual Report Requirements by State
          </Link>{" "}
          page.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">2. Franchise Tax & Minimum Taxes</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Some states impose a franchise tax, privilege tax, or minimum business tax on LLCs regardless of (or in addition to) income. The best-known example is California’s annual LLC tax — $400 in the first taxable year for 2027–2029 formations, then $800 a year. Delaware, Tennessee, and several other states also have material recurring charges that are easy to overlook when comparing only formation fees.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">States with higher recurring state costs</h2>
        <p className="mt-2 text-sm text-slate-600">
          Approximate annualized state-level recurring cost (report fee + franchise/privilege tax where applicable). Does not include registered agent or local licenses.
        </p>
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Est. Yearly State Cost</th>
                <th className="px-4 py-3 font-medium">Formation Fee</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {highRecurring.map((s) => (
                <tr key={s.slug} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                      {s.state}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#102A43]">
                    ${Math.round(s.yearly).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">${s.formationFee}</td>
                  <td className="px-4 py-3">
                    <Link href={`/llc-cost-by-state/${s.slug}`} className="text-xs text-[#1769AA] hover:underline">
                      Details →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">3. Publication Requirements</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          A small number of states require newly formed LLCs to publish a notice in newspapers. New York is the most expensive and best-known example; the cost can run into the hundreds or more than a thousand dollars depending on the county. Arizona and Nebraska also have publication rules in certain situations. These costs are one-time but can significantly raise year-one totals.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">4. Registered Agent</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Every LLC must maintain a registered agent with a physical address in the state of formation. You can often serve as your own agent if you have a qualifying address in that state, which costs $0 in agent fees but places your address on the public record. Commercial registered agent services typically charge $50–$300 per year and can improve privacy and reliability.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">5. Other common extras</h2>
        <ul className="mt-4 space-y-2 text-slate-700">
          <li className="flex gap-2"><span className="text-[#1769AA]">•</span> Name reservation fees (optional or required in some states)</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">•</span> Expedited processing fees</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">•</span> Certified copies or certificates of good standing</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">•</span> Local business licenses and permits</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">•</span> Professional or industry-specific licenses</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">•</span> Operating agreement drafting (if using an attorney)</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">•</span> Initial EIN is free from the IRS; third-party services may charge</li>
        </ul>
        <p className="mt-4">
          <Link href="/how-to-get-an-ein-for-free" className="font-medium text-[#1769AA] hover:underline">
            How to get an EIN for free →
          </Link>
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">How to budget realistically</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          When comparing states or deciding whether to form an LLC, look at both the formation fee and the expected recurring costs for at least three to five years. Add a realistic registered agent cost if you will not serve as your own agent, and check whether your city or industry requires additional licenses.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          The free calculator on this site is designed to show 1-year, 3-year, and 5-year totals so you can see the long-term picture instead of only the first filing fee.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Two related tools help with the other end of the picture: the{" "}
          <Link href="/tools/llc-dissolution-cost-calculator" className="text-[#1769AA] hover:underline">
            LLC Dissolution Cost Calculator
          </Link>{" "}
          prices closing an LLC in every state, and the{" "}
          <Link href="/tools/llc-tax-estimator" className="text-[#1769AA] hover:underline">
            LLC Tax Estimator
          </Link>{" "}
          estimates the federal tax on your LLC&apos;s profit.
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

      <section className="mt-12 rounded-2xl bg-[#102A43] px-6 py-8 text-center text-white">
        <h2 className="text-xl font-bold">Estimate your multi-year cost</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-blue-100">
          Use the free calculator to project formation + recurring fees for any verified state, with optional registered agent.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/llc-cost-calculator"
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#102A43] transition hover:bg-blue-50"
          >
            Open Calculator
          </Link>
          <Link
            href="/cheapest-states-to-form-an-llc"
            className="rounded-lg border border-white/40 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Cheapest States
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-[#102A43]">Related guides</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/how-much-does-it-cost-to-start-an-llc" className="text-[#1769AA] hover:underline">
              How Much Does It Cost to Start an LLC?
            </Link>
          </li>
          <li>
            <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
              Annual Report Requirements by State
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
            <Link href="/how-to-form-an-llc" className="text-[#1769AA] hover:underline">
              How to Form an LLC
            </Link>
          </li>
          <li>
            <Link href="/tools/llc-dissolution-cost-calculator" className="text-[#1769AA] hover:underline">
              How Much Does It Cost to Dissolve an LLC?
            </Link>
          </li>
          <li>
            <Link href="/tools/llc-tax-estimator" className="text-[#1769AA] hover:underline">
              LLC Tax Estimator
            </Link>
          </li>
          <li>
            <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
              2027 LLC Fee Dataset (CSV)
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state/california" className="text-[#1769AA] hover:underline">
              California LLC Cost
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state/nevada" className="text-[#1769AA] hover:underline">
              Nevada LLC Cost
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state/delaware" className="text-[#1769AA] hover:underline">
              Delaware LLC Cost
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state/wyoming" className="text-[#1769AA] hover:underline">
              Wyoming LLC Cost
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state/montana" className="text-[#1769AA] hover:underline">
              Montana LLC Formation Costs and Fees
            </Link>
          </li>
          <li>
            <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">
              Sources & Methodology
            </Link>
          </li>
        </ul>
      </section>

      <p className="mt-10 text-xs leading-relaxed text-slate-500">
        Data is drawn from official state sources with verification dates. This page is educational only and is not legal, tax, or financial advice. Always confirm current requirements on the official state website.
      </p>
    </div>
  );
}
