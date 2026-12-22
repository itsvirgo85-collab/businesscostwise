import type { Metadata } from "next";
import Link from "next/link";
import { STATE_FEES } from "@/data/stateFees";
import { calculateFirstYearStateCost, calculateFiveYearStateCost } from "@/lib/stateCost";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import YearOneVsFiveYearCalculator from "@/components/calculators/YearOneVsFiveYearCalculator";

export const metadata: Metadata = {
  title: { absolute: "How Much Does an LLC Cost? 2027 Fees in All 50 States" },
  description:
    "How much does an LLC cost? Filing fees plus yearly reports and taxes — compare 1, 3 & 5-year totals for all 50 states + DC.",
  alternates: { canonical: "/how-much-does-it-cost-to-start-an-llc" },
  openGraph: {
    title: "How Much Does an LLC Cost? 2027 Fees in All 50 States",
    description:
      "How much does an LLC cost? Filing fees plus yearly reports and taxes — compare 1, 3 & 5-year totals for all 50 states + DC.",
    type: "article",
    url: "/how-much-does-it-cost-to-start-an-llc",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "How Much Does an LLC Cost in 2027?",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "How Much Does an LLC Cost? 2027 Fees in All 50 States",
    description:
      "How much does an LLC cost? Filing fees plus yearly reports and taxes — compare 1, 3 & 5-year totals for all 50 states + DC.",
    images: ["/twitter-image"],
  },
};

export default function HowMuchDoesItCostPage() {
  const verified = STATE_FEES.filter((s) => s.status === "verified" && s.formationFee != null);
  const cheapest = [...verified].sort((a, b) => (a.formationFee ?? 999) - (b.formationFee ?? 999)).slice(0, 5);
  const expensive = [...verified].sort((a, b) => (b.formationFee ?? 0) - (a.formationFee ?? 0)).slice(0, 5);
  const newMexico = verified.find((s) => s.slug === "new-mexico");
  const wyoming = verified.find((s) => s.slug === "wyoming");
  const delaware = verified.find((s) => s.slug === "delaware");
  const california = verified.find((s) => s.slug === "california");
  const florida = verified.find((s) => s.slug === "florida");
  const alabama = verified.find((s) => s.slug === "alabama");
  const texas = verified.find((s) => s.slug === "texas");
  const newYork = verified.find((s) => s.slug === "new-york");
  const nevada = verified.find((s) => s.slug === "nevada");
  const massachusetts = verified.find((s) => s.slug === "massachusetts");
  const formationFeeValues = verified
    .filter((s) => s.formationFee != null)
    .map((s) => s.formationFee as number);
  const meanFormationFee = Math.round(
    formationFeeValues.reduce((a, b) => a + b, 0) / formationFeeValues.length,
  );
  const yearOne = (slug: string) => {
    const s = verified.find((item) => item.slug === slug);
    return s ? calculateFirstYearStateCost(s) : 0;
  };
  const cheapestFive = [...verified]
    .sort((a, b) => calculateFiveYearStateCost(a) - calculateFiveYearStateCost(b))
    .slice(0, 5);
  const priciestFive = [...verified]
    .sort((a, b) => calculateFiveYearStateCost(b) - calculateFiveYearStateCost(a))
    .slice(0, 5);
  const cheapestFiveTotal = cheapestFive[0] ? calculateFiveYearStateCost(cheapestFive[0]) : 0;
  const priciestFiveTotal = priciestFive[0] ? calculateFiveYearStateCost(priciestFive[0]) : 0;
  const zeroReportStates = verified
    .filter((s) => (s.annualFee ?? null) === 0 && (s.franchiseTax ?? 0) === 0)
    .map((s) => s.state);
  const fiveYear = (slug: string) => {
    const s = verified.find((item) => item.slug === slug);
    return s ? calculateFiveYearStateCost(s) : 0;
  };
  const agentFiveYear = 5 * 125;

  const faqs = [
    {
      question: "How much does an LLC cost?",
      answer:
        `How much does an LLC cost? State filing fees run from $${cheapest[0]?.formationFee} in ${cheapest[0]?.state} to $${expensive[0]?.formationFee} in ${expensive[0]?.state}, and the total over five years runs from $${cheapestFiveTotal.toLocaleString()} in ${cheapestFive[0]?.state} to $${priciestFiveTotal.toLocaleString()} in ${priciestFive[0]?.state}. Use the calculator on this page for your state's exact 1-, 3- and 5-year totals.`,
    },
    {
      question: "How much does an LLC cost for a small business?",
      answer:
        `For a small business, an LLC costs the state filing fee to start — from $${cheapest[0]?.formationFee} in ${cheapest[0]?.state} to $${expensive[0]?.formationFee} in ${expensive[0]?.state} — plus recurring annual report fees or franchise taxes, and a registered agent if you hire one. Over five years, state fees alone run from $${cheapestFiveTotal.toLocaleString()} in ${cheapestFive[0]?.state} to $${priciestFiveTotal.toLocaleString()} in ${priciestFive[0]?.state}. Price your state with the calculator on this page.`,
    },
    {
      question: "How much does it cost to file an LLC?",
      answer:
        `Filing an LLC costs the state formation fee: $${cheapest[0]?.formationFee}–$${expensive[0]?.formationFee} depending on the state, with a median of about $100. Examples are $${florida?.formationFee} in Florida, $${texas?.formationFee} in Texas and $${california?.formationFee} in California. Filing is only the first cost — annual reports and franchise taxes follow in most states.`,
    },
    {
      question: "What does it cost to start an LLC?",
      answer:
        `What it costs to start an LLC is the formation filing fee plus any charge required with formation and the first recurring fee. State filing fees run $${cheapest[0]?.formationFee}–$${expensive[0]?.formationFee}; year-one state totals and 5-year totals for every state are in the tables on this page and the free calculator.`,
    },
    {
      question: "How much does it cost to start an LLC in 2026?",
      answer:
        `State filing fees range from $${cheapest[0]?.formationFee} in ${cheapest[0]?.state} to about $${expensive[0]?.formationFee} in ${expensive[0]?.state}. The median is roughly $100 and the mean across all 50 states + DC is $${meanFormationFee}. Your total first-year cost is usually higher after annual reports, franchise taxes, registered agent fees, and any publication requirements. Use the free calculator for state-specific 1-, 3-, and 5-year estimates.`,
    },
    {
      question: "What is the cost of filing an LLC?",
      answer:
        `Filing fees range from $${cheapest[0]?.formationFee} in ${cheapest[0]?.state} to $${expensive[0]?.formationFee} in ${expensive[0]?.state}, with a median of about $100. Examples from verified state data are $${newMexico?.formationFee} in New Mexico, $${wyoming?.formationFee} in Wyoming, $${delaware?.formationFee} in Delaware and $${florida?.formationFee} in Florida. The filing fee is only the first cost — annual reports, franchise taxes and a registered agent add to the yearly total.`,
    },
    {
      question: "What is the cheapest state to form an LLC?",
      answer:
        `${cheapest[0]?.state} currently has one of the lowest official formation fees at $${cheapest[0]?.formationFee}. Several other states charge $${cheapest[1]?.formationFee}–$${cheapest[2]?.formationFee}. The cheapest states to keep an LLC long-term are often those with little or no annual report fee. Always confirm on the official state website.`,
    },
    {
      question: "Why is California expensive for LLCs?",
      answer:
        `California charges a relatively low formation fee (around $${california?.formationFee}), but it imposes a $${california?.franchiseTax} minimum annual franchise tax regardless of income. That makes it one of the most expensive states to maintain an LLC over time. Over five years, California costs $${fiveYear("california").toLocaleString()} in state fees alone.`,
    },
    {
      question: "Do I need a registered agent?",
      answer:
        "Yes. Every state requires an LLC to maintain a registered agent with a physical address in that state. You can often serve as your own agent if you have a qualifying address, or you can hire a commercial service, typically $50–$300 per year.",
    },
    {
      question: "Are there hidden costs beyond the filing fee?",
      answer:
        "Yes. Common extras include annual or biennial report fees, franchise or privilege taxes, newspaper publication in a few states (especially New York), registered agent fees, and local business licenses.",
    },
    {
      question: "Is the EIN free?",
      answer:
        "Yes. You can obtain an Employer Identification Number (EIN) directly from the IRS at no charge. Some third-party services charge a fee for the same filing.",
    },
    {
      question: "How much does an LLC cost in Texas?",
      answer:
        `Texas has a $${texas?.formationFee} formation filing fee. LLCs still file an annual Public Information Report (PIR) or Ownership Information Report (OIR). Entities below the current no-tax-due revenue threshold generally owe no franchise tax, but the threshold and reporting rules can change. Verify current requirements with the Texas Comptroller.`,
    },
    {
      question: "Can I form an LLC for free?",
      answer:
        "Almost never. The state filing fee is required. Some services advertise free formation but still require you to pay the official state fee and often charge for registered agent or other add-ons.",
    },
    {
      question: "How much does it cost to maintain an LLC each year?",
      answer:
        "It varies widely. Some states have little or no annual report fee. Others charge $50–$300+ for annual reports, and a few (notably California) impose significant franchise taxes. Always check both formation and recurring costs for your state.",
    },
    {
      question: "Does the cost include an operating agreement or EIN?",
      answer:
        "No. The state filing fee only covers creating the LLC with the state. An operating agreement is a separate internal document, and an EIN is obtained free from the IRS.",
    },
    {
      question: "How much does an LLC cost per year in ongoing state renewal fees?",
      answer:
        `Ongoing state renewal fees range from $0 a year in states like ${zeroReportStates.slice(0, 4).join(", ")} to $${delaware?.franchiseTax ?? 400} a year in Delaware and $${california?.franchiseTax ?? 800} a year in California. Many states charge between $25 and $150 a year or every two years to keep an LLC in good standing. Use the calculator above to check your state's exact fee and 5-year renewal total.`,
    },
    {
      question: "How much does a Wyoming vs. Delaware vs. New Mexico LLC cost over 5 years?",
      answer:
        `In official state fees over 5 years, New Mexico costs $${fiveYear("new-mexico")} total ($${newMexico?.formationFee ?? 50} filing, $0 a year renewal), Wyoming costs $${fiveYear("wyoming")} ($${wyoming?.formationFee ?? 100} filing plus $${wyoming?.annualFee ?? 60} a year), and Delaware costs $${fiveYear("delaware")} ($${delaware?.formationFee ?? 110} filing plus $${delaware?.franchiseTax ?? 400} a year). Adding a $125-a-year registered agent brings 5-year totals to $${fiveYear("new-mexico") + agentFiveYear} in New Mexico, $${fiveYear("wyoming") + agentFiveYear} in Wyoming, and $${fiveYear("delaware") + agentFiveYear} in Delaware.`,
    },
    {
      question: "How much does ongoing LLC administration cost?",
      answer:
        `Ongoing LLC administration is the yearly cost of keeping the LLC in good standing: the annual or biennial report renewal, any franchise or privilege tax, a registered agent if you hire one, and local licenses. The state part alone ranges from $0 a year in states with no report fee to $${massachusetts?.annualFee} a year for an annual report, plus franchise taxes where they apply. A commercial registered agent typically costs $50–$300 a year.`,
    },
    {
      question: "What is a Series LLC and how much does it cost?",
      answer:
        `A Series LLC is a single LLC that can create separate series, each holding its own assets and liabilities, under one umbrella entity. Only some states allow series LLCs. In Texas, for example, a Series LLC costs the same $${texas?.formationFee} state filing fee as a regular LLC for the Certificate of Formation; a protected series needs no extra state filing, while a registered series is filed separately for a further $${texas?.formationFee}. Confirm whether your state allows series LLCs before choosing this structure.`,
    },
    {
      question: "How much does a PLLC cost?",
      answer:
        `A PLLC (professional LLC) usually costs the same state filing fee as a regular LLC — for example $${newYork?.formationFee} in New York. Only licensed professionals can form a PLLC, and extra steps such as licensing-authority approval and newspaper publication can add significant cost, so the total is often higher than the filing fee alone.`,
    },
    {
      question: "How much does a business license cost for an LLC?",
      answer:
        `There is no single price. Most states do not charge one general business license fee at the state level; city and county business licenses vary by location and business type, so the cost must be checked with the local licensing office. Nevada is an exception: its State Business License is charged each year on top of its annual list fee — the two together are $${nevada?.annualFee} a year in our data. Budget for licences separately from the state LLC formation fee.`,
    },
    {
      question: "What is the cost of doing business in a state?",
      answer:
        "The LLC filing fee is only one part of the cost of doing business in a state. The full cost also includes recurring state fees, local business licenses, state and local taxes, rent, payroll and any industry permits. There is no single cost-of-doing-business figure for a state — use the state page on this site for the LLC part, then check local licensing and tax rules for the rest.",
    },
    {
      question: "How are LLCs taxed and how much tax does an LLC pay?",
      answer:
        "By default, a single-member LLC is taxed as a sole proprietorship and a multi-member LLC as a partnership: profit passes through to the owners' personal returns, and the LLC itself pays no federal income tax. Owners pay self-employment tax (15.3% on 92.35% of profit) plus income tax on their share. A $100,000 profit for a single filer means roughly $25,700 total federal tax. Use the LLC Tax Estimator on this site for your own numbers.",
    },
    {
      question: "How much should an LLC set aside for quarterly estimated taxes?",
      answer:
        "A common rule is 25–30% of profit, but the right figure depends on your profit and filing status — the LLC Tax Estimator gives an estimated quarterly amount from your actual numbers. The 2026 due dates are 15 April, 15 June, 15 September 2026, and 15 January 2027. Paying quarterly avoids underpayment penalties.",
    },
    {
      question: "What tax deductions can an LLC claim?",
      answer:
        "Ordinary and necessary business expenses: home office, equipment, software, travel, insurance, licences, and professional fees — plus half of your self-employment tax and, for many owners, the 20% qualified business income (QBI) deduction. Keep receipts and a separate business account: deductions need records, not just a category.",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <FaqJsonLd faqs={faqs} />

      <Breadcrumbs
        items={[
          { name: "Home", item: "/" },
          { name: "Guides", item: "/guides" },
          { name: "How Much Does It Cost to Start an LLC", item: "/how-much-does-it-cost-to-start-an-llc" },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
        How Much Does an LLC Cost in 2027?
      </h1>

      <p className="mt-4 text-lg text-slate-600 leading-relaxed">
        <strong>Short answer:</strong> How much does an LLC cost? State filing fees run from{" "}
        <strong>${cheapest[0]?.formationFee}</strong> ({cheapest[0]?.state}) to around{" "}
        <strong>${expensive[0]?.formationFee}</strong> ({expensive[0]?.state}). The median is roughly $100 and the mean across all 50 states + DC is ${meanFormationFee}. The real cost is almost always higher once you add annual reports, franchise taxes, registered agent fees, and — in a few states — newspaper publication.
      </p>

      <p className="mt-3 text-slate-600 leading-relaxed">
        This page breaks down every major cost category so you can budget accurately before you file. Figures are drawn from official government sources and reviewed for 2027 planning. Alabama is included: Certificate of Formation ${alabama?.formationFee}, no annual report, and a variable Business Privilege Tax that applies only above the state&apos;s exemption threshold (see the{" "}
        <Link href="/llc-cost-by-state/alabama" className="text-[#1769AA] hover:underline">
          Alabama state page
        </Link>{" "}
        for the current figure).
      </p>

      <p className="mt-4 text-sm font-medium text-[#102A43]">
        ✓ Fees checked 14 Dec 2026 for 2027 planning — every figure on this page comes from official state sources.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/llc-cost-calculator"
          className="rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1769AA]"
        >
          Free LLC Cost Calculator →
        </Link>
        <Link
          href="/how-to-form-an-llc"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          How to form an LLC
        </Link>
        <Link
          href="/llc-cost-by-state"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          50 states + DC table
        </Link>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">
          How we source and verify fees →
        </Link>{" "}
        ·{" "}
        <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
          Download the 2027 fee dataset (CSV/JSON) →
        </Link>
      </p>

      <p className="mt-3 text-sm text-slate-600">
        Popular state breakdowns:{" "}
        <Link href="/llc-cost-by-state/ohio" className="text-[#1769AA] hover:underline">Ohio LLC cost</Link>
        {" · "}
        <Link href="/llc-cost-by-state/florida" className="text-[#1769AA] hover:underline">cost to form an LLC in Florida</Link>
        {" · "}
        <Link href="/llc-cost-by-state/texas" className="text-[#1769AA] hover:underline">LLC cost in Texas</Link>
        {" · "}
        <Link href="/llc-cost-by-state/california" className="text-[#1769AA] hover:underline">how much an LLC costs in California</Link>
        {" · "}
        <Link href="/llc-cost-by-state/illinois" className="text-[#1769AA] hover:underline">how much an LLC costs in Illinois</Link>
        {" · "}
        <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">cheapest state to form an LLC</Link>
      </p>

      <section className="mt-8">
        <h2 className="text-2xl font-bold text-[#102A43]">Cheapest states over 5 years</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          If you are asking what does it cost to start an LLC over five years —
          not just the filing fee — the table below ranks the cheapest states by
          total state cost. The agent column adds a $125-a-year registered agent
          for comparison; state fees alone are the middle column.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Formation fee</th>
                <th className="px-4 py-3 font-medium">5-year state cost</th>
                <th className="px-4 py-3 font-medium">5-year with $125/yr agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cheapestFive.map((s) => (
                <tr key={s.slug} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                      {s.state}
                    </Link>
                  </td>
                  <td className="px-4 py-3">${s.formationFee}</td>
                  <td className="px-4 py-3 font-semibold text-[#102A43]">
                    ${calculateFiveYearStateCost(s).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    ${(calculateFiveYearStateCost(s) + agentFiveYear).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Five-year totals count five recurring payments. See the full ranking on{" "}
          <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
            Cheapest States to Form an LLC
          </Link>
          .
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">How much does an LLC cost per year?</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          It depends on the state: several states charge $0 a year in report
          fees, Delaware charges ${delaware?.franchiseTax} a year in LLC tax,
          and California charges ${california?.franchiseTax} a year in franchise
          tax. Most states fall between $25 and $150 a year, or every two years
          for biennial reports. Use the calculator below to check your
          state&apos;s exact yearly and 5-year renewal total.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">How much does an LLC cost over 5 years?</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Over five years, total state fees run from ${cheapestFiveTotal.toLocaleString()} in {cheapestFive[0]?.state}{" "}
          to ${priciestFiveTotal.toLocaleString()} in {priciestFive[0]?.state}. The formation fee alone misleads:
          California charges only ${california?.formationFee} to form, but its ${california?.franchiseTax}-a-year
          franchise tax makes it the priciest state over five years at ${fiveYear("california").toLocaleString()}.
          Compare the full state table on{" "}
          <Link href="/llc-cost-by-state" className="text-[#1769AA] hover:underline">
            LLC cost by state
          </Link>
          , or check your own numbers with the{" "}
          <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
            free calculator
          </Link>
          . See also the{" "}
          <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
            cheapest states
          </Link>{" "}
          and{" "}
          <Link href="/most-expensive-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
            most expensive states
          </Link>{" "}
          rankings.
        </p>
      </section>

      <div className="mt-8">
        <YearOneVsFiveYearCalculator />
      </div>

      <section className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-[#102A43]">Quick answer (2027)</h2>
        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          <li>
            <strong>Formation fee range:</strong> ${cheapest[0]?.formationFee} – ${expensive[0]?.formationFee} (median ~$100)
          </li>
          <li>
            <strong>Cheapest to form:</strong>{" "}
            {cheapest
              .slice(0, 3)
              .map((s) => `${s.state} $${s.formationFee}`)
              .join(", ")}
          </li>
          <li>
            <strong>Most expensive to keep:</strong> {california?.state} (${california?.franchiseTax} franchise tax every year)
          </li>
          <li>
            <strong>Often overlooked:</strong> Annual reports, publication (NY), registered agent, local licenses
          </li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">1. State formation filing fee</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          This is the one-time fee you pay the Secretary of State (or equivalent agency) to file Articles of Organization or Certificate of Formation. It is the number most comparison tables lead with — and the one that often matters least over a five-year horizon.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Formation fees are set by each state and can change. Always verify the current amount on the official state website before filing. Our calculator and state pages link directly to those official sources.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-[#102A43]">Lowest formation fees</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {cheapest.map((s) => (
                <li key={s.slug} className="flex justify-between">
                  <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                    {s.state}
                  </Link>
                  <span className="font-medium">${s.formationFee}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/cheapest-states-to-form-an-llc"
              className="mt-3 inline-block text-xs text-[#1769AA] hover:underline"
            >
              Full cheapest ranking →
            </Link>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-[#102A43]">Highest formation fees</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {expensive.map((s) => (
                <li key={s.slug} className="flex justify-between">
                  <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                    {s.state}
                  </Link>
                  <span className="font-medium">${s.formationFee}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/most-expensive-states-to-form-an-llc"
              className="mt-3 inline-block text-xs text-[#1769AA] hover:underline"
            >
              Full most expensive ranking →
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">2. Recurring state costs (the real long-term bill)</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Most states require an annual or biennial report. Some also impose a franchise tax, privilege tax, or business entity tax. These recurring costs often matter more than the initial filing fee if you plan to keep the LLC for several years.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          California is the clearest example: the formation fee is relatively low, but the ${california?.franchiseTax} minimum annual franchise tax applies regardless of whether the LLC has income. Other states have modest report fees or none at all for many small LLCs.
        </p>
        <p className="mt-3 text-slate-700">
          See{" "}
          <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
            Annual Report Requirements by State
          </Link>{" "}
          and{" "}
          <Link href="/hidden-costs-of-forming-an-llc" className="text-[#1769AA] hover:underline">
            Hidden Costs of Forming an LLC
          </Link>{" "}
          for a clearer picture of ongoing obligations.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">3. Costs people often forget</h2>
        <div className="mt-4 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="font-semibold text-[#102A43]">Registered agent</h3>
            <p className="mt-1 text-sm text-slate-600">
              Required in every state. You can often serve as your own agent for $0 if you have a qualifying physical address in the formation state. Commercial registered agent services typically cost $50–$300 per year and can add privacy and reliability.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="font-semibold text-[#102A43]">Publication requirements</h3>
            <p className="mt-1 text-sm text-slate-600">
              A small number of states require new LLCs to publish a notice in a local newspaper. New York is the most expensive and well-known example. Arizona and Nebraska can also have publication rules. These are usually one-time costs but can add hundreds of dollars in the first year.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="font-semibold text-[#102A43]">Local licenses, permits & EIN</h3>
            <p className="mt-1 text-sm text-slate-600">
              City and county business licenses are separate from state formation. An Employer Identification Number (EIN) is free from the IRS. Be cautious of third-party sites that charge for the same free IRS filing. See{" "}
              <Link href="/how-to-get-an-ein-for-free" className="text-[#1769AA] hover:underline">
                how to get an EIN for free
              </Link>
              .
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="font-semibold text-[#102A43]">Name reservation & expedited processing</h3>
            <p className="mt-1 text-sm text-slate-600">
              Some states let you reserve a name for a fee before filing. Expedited or same-day processing is also available in many states for an extra charge. These are optional but useful if timing matters.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">4. How cost fits into the formation process</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Knowing the cost is only useful if you also understand the steps. After you estimate your numbers with the calculator, the practical sequence is:
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">
          <li>Choose your formation state (usually where you live or primarily operate).</li>
          <li>Select and check a unique business name.</li>
          <li>Appoint a registered agent.</li>
          <li>File Articles of Organization / Certificate of Formation and pay the state fee.</li>
          <li>Create an operating agreement.</li>
          <li>Get a free EIN from the IRS if needed.</li>
          <li>Open a business bank account and stay compliant with annual reports.</li>
        </ol>
        <p className="mt-4">
          <Link href="/how-to-form-an-llc" className="font-medium text-[#1769AA] hover:underline">
            Full step-by-step: How to form an LLC →
          </Link>
          {" · "}
          <Link href="/how-long-does-it-take-to-start-an-llc" className="font-medium text-[#1769AA] hover:underline">
            How long does it take?
          </Link>
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">5. DIY vs formation services — cost perspective</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          You can file directly with the state in most cases. Formation services handle the paperwork and often include a year of registered agent service. They charge their own fee on top of the official state filing fee. The state fee itself does not disappear.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          If your situation is simple (single-member, home state, standard structure), DIY is usually cheaper. If you value convenience, privacy, or help with ongoing compliance, a reputable service can be worth the extra cost. Always separate the official state fee from the service fee when comparing options.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">6. Formation-service prices — what the $0 plans really cost</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Filing yourself costs only the state fee. Formation services charge their own fee on
          top of it — and a $0 headline price does not mean $0 total. The table below shows
          the entry, mid and top packages of the three best-known services, as listed on
          their own pricing pages in Dec 2026. Prices change; check the service&apos;s own
          page before you buy. We are not affiliated with these services and earn nothing
          from them.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Entry</th>
                <th className="px-4 py-3 font-medium">Mid</th>
                <th className="px-4 py-3 font-medium">Top</th>
                <th className="px-4 py-3 font-medium">Registered agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">Northwest Registered Agent</td>
                <td className="px-4 py-3">$39 + state fee (promo; regular $100)</td>
                <td className="px-4 py-3">Single flat package</td>
                <td className="px-4 py-3">—</td>
                <td className="px-4 py-3">Free year 1, then $125/yr</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">Bizee</td>
                <td className="px-4 py-3">Basic $0 + state fee</td>
                <td className="px-4 py-3">Standard $199 + state fee</td>
                <td className="px-4 py-3">Premium $299 + state fee</td>
                <td className="px-4 py-3">Free year 1, then $149/yr</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">ZenBusiness</td>
                <td className="px-4 py-3">Starter $0 + state fee</td>
                <td className="px-4 py-3">Pro $199/yr + state fee</td>
                <td className="px-4 py-3">Premium $299/yr + state fee</td>
                <td className="px-4 py-3">Not included; $199/yr ($99 first year)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Read the fine print before you compare: Northwest&apos;s $39 includes the first year
          of registered agent service and an operating agreement. Bizee&apos;s $0 Basic charges
          $70 for an EIN and $99 for an operating agreement as add-ons — both are included
          in Standard ($199). ZenBusiness&apos;s $0 Starter charges $99 each for an EIN and an
          operating agreement — both are included in Pro ($199/yr). An EIN is free from the
          IRS if you file it yourself.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">7. Worked examples: what two founders actually pay</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          <strong>Single-member, home state (Wyoming).</strong> Maya lives in Wyoming and forms
          there. Formation is ${wyoming?.formationFee} and the annual report is $
          {wyoming?.annualFee} a year. Year 1 in state fees: ${yearOne("wyoming")}; over five
          years: ${fiveYear("wyoming")}. No second state, no foreign registration, nothing
          else to pay the state.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          <strong>Multi-state (Delaware + a second state).</strong> Omar forms in Delaware ($
          {delaware?.formationFee} to form, ${delaware?.franchiseTax} a year) but operates in
          a second state, so he also registers there as a foreign LLC. Delaware alone costs $
          {yearOne("delaware")} in year 1 and ${fiveYear("delaware")} over five years — and
          the second state&apos;s foreign-qualification filing and its own recurring fees sit
          on top. Run the{" "}
          <Link href="/tools/foreign-qualification-cost-calculator" className="font-medium text-[#1769AA] hover:underline">
            Foreign Qualification Cost Calculator
          </Link>{" "}
          for that state&apos;s exact figure before you decide.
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
        <h2 className="text-xl font-bold">Calculate your exact state cost in 30 seconds</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-blue-100">
          Free, no signup. Official source links on every state. See 1-year, 3-year, and 5-year totals.
        </p>
        <Link
          href="/llc-cost-calculator"
          className="mt-5 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#102A43] transition hover:bg-blue-50"
        >
          Open LLC Cost Calculator
        </Link>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-[#102A43]">Related guides</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/how-to-form-an-llc" className="text-[#1769AA] hover:underline">
              How to Form an LLC (step-by-step)
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state" className="text-[#1769AA] hover:underline">
              LLC Cost by State (all 50 states + DC)
            </Link>
          </li>
          <li>
            <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Cheapest States to Form an LLC 2026
            </Link>
          </li>
          <li>
            <Link href="/most-expensive-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Most Expensive States
            </Link>
          </li>
          <li>
            <Link href="/hidden-costs-of-forming-an-llc" className="text-[#1769AA] hover:underline">
              Hidden Costs of Forming an LLC
            </Link>
          </li>
          <li>
            <Link href="/tools/llc-tax-estimator" className="text-[#1769AA] hover:underline">
              LLC Tax Estimator
            </Link>
          </li>
          <li>
            <Link href="/tools/llc-dissolution-cost-calculator" className="text-[#1769AA] hover:underline">
              LLC Dissolution Cost Calculator
            </Link>
          </li>
          <li>
            <Link href="/tools/best-state-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Best State to Form an LLC
            </Link>
          </li>
          <li>
            <Link href="/tools/llc-vs-s-corp-tax-savings-calculator" className="text-[#1769AA] hover:underline">
              LLC vs S-Corp Tax Savings Calculator
            </Link>
          </li>
          <li>
            <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
              Annual Report Requirements by State
            </Link>
          </li>
          <li>
            <Link href="/business-structures/llc-vs-sole-proprietorship" className="text-[#1769AA] hover:underline">
              LLC vs Sole Proprietorship
            </Link>
          </li>
          <li>
            <Link href="/asset-protection" className="text-[#1769AA] hover:underline">
              Does an LLC Protect Personal Assets?
            </Link>
          </li>
          <li>
            <Link href="/how-to-get-an-ein-for-free" className="text-[#1769AA] hover:underline">
              How to Get an EIN for Free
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
        Educational resource only. Fees and requirements change. Always confirm current amounts and rules on the official state website before filing. This site is not affiliated with any government agency.
      </p>
    </div>
  );
}
