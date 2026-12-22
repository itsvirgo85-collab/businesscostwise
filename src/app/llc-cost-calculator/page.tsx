import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LLCCostCalculator from "@/components/calculators/LLCCostCalculator";
import { STATE_FEES, getStateBySlug } from "@/data/stateFees";
import {
  calculateFirstYearStateCost,
  calculateFiveYearStateCost,
  mailFormationFeeDifference,
} from "@/lib/stateCost";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = {
  title: { absolute: "LLC Cost Calculator by State 2027: Online vs Mail" },
  description:
    "Free LLC cost calculator for all 50 states + DC: online vs mail fees, required charges, annual reports and franchise taxes, with year 1 and 5-year totals.",
  alternates: { canonical: "/llc-cost-calculator" },
  openGraph: {
    title: "LLC Cost Calculator by State 2027: Online vs Mail",
    description:
      "Free LLC cost calculator for all 50 states + DC: online vs mail fees, required charges, annual reports and franchise taxes, with year 1 and 5-year totals.",
    type: "website",
    url: "/llc-cost-calculator",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "LLC Cost Calculator by State 2027: Online vs Mail" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LLC Cost Calculator by State 2027: Online vs Mail",
    description:
      "Free LLC cost calculator for all 50 states + DC: online vs mail fees, required charges, annual reports and franchise taxes, with year 1 and 5-year totals.",
    images: ["/twitter-image"],
  },
};

export default function LLCCostCalculatorPage() {
  const delaware = getStateBySlug("delaware")!;
  const verified = STATE_FEES.filter((s) => s.status === "verified");
  const byFiveYear = [...verified]
    .map((s) => ({ fee: s, total: calculateFiveYearStateCost(s) }))
    .sort((a, b) => a.total - b.total);
  const cheapestFiveYear = byFiveYear.slice(0, 4);
  const priciestFiveYear = [...byFiveYear].reverse().slice(0, 3);
  // A typical commercial registered agent ($125 a year) sits inside the
  // usual $50–$300 market range this page already states; it is the same
  // comparison figure the how-much guide uses.
  const agentYear = 125;
  const agentFiveYear = 5 * agentYear;
  const yearOneTotal = (slug: string) => {
    const s = getStateBySlug(slug);
    return s ? calculateFirstYearStateCost(s) : 0;
  };
  const fiveYearTotal = (slug: string) => {
    const s = getStateBySlug(slug);
    return s ? calculateFiveYearStateCost(s) : 0;
  };
  // Computed from the verified data, never hardcoded: states where the
  // mail/paper formation fee differs from the online fee, and states with
  // a mandatory charge due with formation.
  const mailFeeStates = verified
    .filter((s) => mailFormationFeeDifference(s) != null)
    .sort((a, b) => a.state.localeCompare(b.state));
  const requiredChargeStates = verified
    .filter((s) => (s.requiredWithFormation ?? 0) > 0)
    .sort((a, b) => a.state.localeCompare(b.state));
  const faqs = [
    {
      question: "What does this LLC cost calculator include?",
      answer:
        "It estimates the state formation filing fee (online or by mail, where the mail fee differs), charges required with formation such as Nevada's initial list and business licence, annual or biennial report fees, and fixed franchise or entity taxes where those amounts are published as fixed figures. You can also add your own optional amounts, such as a registered agent estimate. Results show 1-year, 3-year, and 5-year totals, with state fees and any agent estimate shown separately.",
    },
    {
      question: "What does the calculator not include?",
      answer:
        "It does not include federal or state income tax, self-employment tax, local business licenses, newspaper publication costs (where required), late fees, or professional service fees beyond amounts you enter yourself. Taxes that depend on income, revenue or net worth are excluded, so totals are minimums — read them with a plus where the calculator notes say a variable charge may apply.",
    },
    {
      question: "Is filing an LLC by mail cheaper than filing online?",
      answer: `Sometimes. In our verified data, ${mailFeeStates.length} states publish a different mail/paper formation fee. Mail is cheaper in ${mailFeeStates
        .filter((s) => (mailFormationFeeDifference(s) ?? 0) < 0)
        .map((s) => `${s.state} ($${s.formationFeeMail} by mail vs $${s.formationFee} online)`)
        .join(", ")}. In the other states in the mail-vs-online section on this page, mail costs more, and everywhere else no different mail fee is published in our verified data, so the calculator uses the same formation fee either way. Only the formation fee changes with filing method; recurring fees are counted on the same basis.`,
    },
    {
      question: "Can I share my calculator result?",
      answer:
        "Yes. Use the Copy link button under the calculator — the link encodes the state, filing method, time period and any optional amounts you entered, so whoever opens it sees the same result.",
    },
    {
      question: "Are the fees official and up to date?",
      answer:
        "Base fees are drawn from official state government sources and marked with verification dates. We monitor those official pages on a recurring schedule. Fees change. Always confirm the current schedule on the official state website before filing or budgeting.",
    },
    {
      question: "Is this legal or tax advice?",
      answer:
        "No. This calculator and the surrounding pages are educational only. They do not create an attorney-client or advisor relationship and should not be used as a substitute for professional advice specific to your situation.",
    },
    {
      question: "Why show multi-year totals?",
      answer:
        "The formation filing fee is only year one. Annual reports and franchise taxes often matter more over time. Multi-year totals help you compare states on the costs that actually accumulate after formation.",
    },
    {
      question: "How much does an LLC cost per year in my state?",
      answer: "It depends on the state. Several states charge no annual report fee at all in our data — Arizona, Missouri, Mississippi and New Mexico among them — while Delaware charges a $400 annual tax, California $800 in franchise tax, Massachusetts $500 a year for its annual report and Rhode Island a $400 minimum tax. Use the calculator above and look at the recurring column for your state, or open your state's page for the exact annual figure.",
    },
    {
      question: "What is the cheapest state to form an LLC with no annual fee?",
      answer: "On five-year cost, Missouri ($45 total), Arizona ($50), Mississippi ($50) and New Mexico ($50) are the cheapest in our data, and none of them charges an annual report fee. But forming out of state only saves money if you do not also have to register as a foreign LLC at home — that second filing usually wipes out the saving, which is why most owners form in their home state.",
    },
    {
      question: "How much does an LLC cost in Ohio, Florida, Texas and Illinois?",
      answer: `From the verified data behind this calculator: Ohio $${yearOneTotal("ohio")} in year one and $${fiveYearTotal("ohio").toLocaleString()} over five years (no annual report); Florida $${yearOneTotal("florida")} in year one and $${fiveYearTotal("florida").toLocaleString()} over five years; Texas $${yearOneTotal("texas")} in year one and $${fiveYearTotal("texas").toLocaleString()} over five years before any franchise tax above the no-tax-due threshold; Illinois $${yearOneTotal("illinois")} in year one and $${fiveYearTotal("illinois").toLocaleString()} over five years. Select any state in the calculator for its exact breakdown.`,
    },
    {
      question: "How much does it cost to form an LLC in California?",
      answer: "About $490 in year one for a 2027 formation: $70 to file the Articles of Organization, $400 in first-year annual tax (SB 122 reduction for first taxable years beginning in 2027–2029), and $20 for the initial Statement of Information due within 90 days. After that, California costs $800 a year in annual tax (plus the $20 Statement of Information every two years), or $3,730 over five years — the most expensive state in our data.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <FaqJsonLd faqs={faqs} />

      <Breadcrumbs
        items={[
          { name: "Home", item: "/" },
          { name: "Tools", item: "/tools" },
          { name: "LLC Cost Calculator", item: "/llc-cost-calculator" },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
        Free LLC Cost Calculator by State (2027)
      </h1>

      <p className="mt-4 max-w-3xl text-lg text-slate-600 leading-relaxed">
        Use this LLC cost calculator: select a US state and filing method (online or by mail) to see the official formation filing fee, charges required with formation, fixed recurring state charges, and estimated 1-year, 3-year, and 5-year totals. Every base figure links to the official government source and carries a verification date, and you can copy a link that restores your exact result.
      </p>

      <p className="mt-3 max-w-3xl text-slate-600 leading-relaxed">
        This is an educational estimating tool only — not a filing service and not legal, tax, or financial advice. Always confirm current fees on the official state website before you file.
      </p>

      <p className="mt-4 max-w-3xl text-sm font-medium text-[#102A43]">
        ✓ Fees checked 14 Dec 2026 for 2027 planning — every figure below comes from official state sources.
      </p>

      <div className="mt-4 max-w-3xl rounded-xl border border-[#1769AA]/30 bg-blue-50 p-4 text-sm leading-relaxed text-slate-700">
        <strong>5-year range:</strong> cheapest over five years is {cheapestFiveYear[0].fee.state} at $
        {cheapestFiveYear[0].total.toLocaleString()}, and priciest is {priciestFiveYear[0].fee.state} at $
        {priciestFiveYear[0].total.toLocaleString()}.{" "}
        <Link href="/cheapest-states-to-form-an-llc" className="font-medium text-[#1769AA] hover:underline">
          Cheapest states →
        </Link>{" "}
        <Link href="/most-expensive-states-to-form-an-llc" className="font-medium text-[#1769AA] hover:underline">
          Most expensive states →
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700">
          Official state source links
        </span>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700">
          Verification dates on fee data
        </span>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700">
          Multi-year totals
        </span>
        <Link
          href="/about/sources-and-methodology"
          className="rounded-full border border-[#1769AA]/30 bg-blue-50 px-3 py-1 font-medium text-[#1769AA] hover:bg-blue-100"
        >
          How we keep fees current →
        </Link>
        <Link
          href="/llc-fees-2027-dataset"
          className="rounded-full border border-[#1769AA]/30 bg-blue-50 px-3 py-1 font-medium text-[#1769AA] hover:bg-blue-100"
        >
          2027 fee dataset (CSV/JSON) →
        </Link>
      </div>

      <div className="mt-6 max-w-3xl rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
        <strong>Delaware correction:</strong> Delaware&apos;s LLC annual tax is ${delaware.franchiseTax} a year for tax
        year 2026, first payable 1 June 2027 — up from $300. Many calculators still show $300.
        In the calculator below, Delaware shows ${delaware.formationFee} to form plus ${delaware.franchiseTax} a year, or ${calculateFiveYearStateCost(delaware).toLocaleString()} over five years.
      </div>

      <div className="mt-10">
        <LLCCostCalculator />
      </div>

      <section className="mt-14 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">What the calculator counts</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
          <li>The state formation filing fee for the method you choose — online, or by mail where a different mail fee is published in our verified data</li>
          <li>Charges required with formation, shown as their own line (for example Nevada&apos;s initial list and business licence)</li>
          <li>Annual or biennial report fees and flat franchise / minimum entity taxes, counted on the same basis as our <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">2027 fee dataset</Link> (checked 14 Dec 2026 for 2027 planning)</li>
          <li>Optional amounts you enter yourself — a registered agent estimate, name reservation, expedited processing — always shown separately from state fees</li>
        </ul>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">What the calculator excludes</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
          <li>Federal income tax, self-employment tax, and state income tax on business profits</li>
          <li>Taxes that depend on income, revenue, net worth or assets — totals are minimums, read them with a &ldquo;+&rdquo; where the calculator notes say a variable charge may apply</li>
          <li>Conditional charges that do not apply to every LLC (for example New York&apos;s IT-204-LL filing fee where it applies)</li>
          <li>Local business licenses or permits, newspaper publication costs (where required), and late fees</li>
          <li>Attorney, accountant, or formation-service fees beyond the amounts you enter — we do not recommend a provider</li>
        </ul>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">Mail vs online formation fees</h2>
        <p className="mt-3 leading-relaxed text-slate-700">
          In {mailFeeStates.length} states our verified data publishes a different formation fee
          for filing by mail/paper than for filing online. Everywhere else, no different mail fee
          is published in our data, so the calculator uses the same formation fee either way — it
          never invents a mail fee. Only the formation fee changes with filing method; recurring
          fees are counted on the same dataset basis, and mail filing usually takes longer than
          online filing.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Online</th>
                <th className="px-4 py-3 font-medium">By mail</th>
                <th className="px-4 py-3 font-medium">Difference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mailFeeStates.map((s) => {
                const difference = mailFormationFeeDifference(s) ?? 0;
                return (
                  <tr key={s.slug} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">
                      <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                        {s.state}
                      </Link>
                    </td>
                    <td className="px-4 py-3">${s.formationFee?.toLocaleString()}</td>
                    <td className="px-4 py-3">${s.formationFeeMail?.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      {difference < 0
                        ? `$${Math.abs(difference).toLocaleString()} less by mail`
                        : `$${difference.toLocaleString()} more by mail`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">Required-with-formation charges</h2>
        <p className="mt-3 leading-relaxed text-slate-700">
          Some states charge more than the formation fee before your LLC exists. The calculator
          shows these as their own labelled line instead of burying them in the formation fee:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
          {requiredChargeStates.map((s) => (
            <li key={s.slug}>
              <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                {s.state}
              </Link>
              : ${s.requiredWithFormation?.toLocaleString()} — {s.requiredWithFormationLabel}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">How to interpret the results</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Use the estimates as a planning range, not a final invoice. The formation fee is paid once; recurring report fees and franchise taxes often dominate the long-term cost. For context on costs beyond the state table, see{" "}
          <Link href="/hidden-costs-of-forming-an-llc" className="text-[#1769AA] hover:underline">
            Hidden Costs of Forming an LLC
          </Link>
          . For the full methodology and source approach, see{" "}
          <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">
            Sources & Methodology
          </Link>
          .
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Planning to form in a low-fee state (such as Wyoming or Delaware) while operating elsewhere? Use the{" "}
          <Link href="/tools/foreign-qualification-cost-calculator" className="text-[#1769AA] hover:underline">
            Foreign Qualification Cost Calculator
          </Link>{" "}
          to estimate dual-state registration and recurring fees before you decide.
        </p>
      </section>

      <figure className="mt-10 max-w-3xl">
        <Image
          src="/images/llc-cost-calculator.svg"
          alt="LLC cost calculator showing formation fees and five-year totals by state"
          width={1200}
          height={630}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-xl border border-slate-200"
        />
        <figcaption className="mt-2 text-sm text-slate-500">Formation fees and five-year totals for all 50 states and DC.</figcaption>
      </figure>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">LLC cost calculator: 5-year total by state</h2>
        <p className="mt-3 leading-relaxed text-slate-700">
          The headline filing fee is only the first year&apos;s cost. The real number is the
          five-year total: formation fee plus every annual report fee and franchise tax the
          state charges in between. On our data, the cheapest five-year totals are{" "}
          {cheapestFiveYear.map((s) => `${s.fee.state} ($${s.total.toLocaleString()})`).join(", ")}
          , while {priciestFiveYear[0].fee.state} reaches $
          {priciestFiveYear[0].total.toLocaleString()} over five years — $
          {priciestFiveYear[0].fee.formationFee} to form, then $
          {priciestFiveYear[0].fee.franchiseTax} a year in franchise tax plus the biennial
          Statement of Information. {priciestFiveYear[1].fee.state} ($
          {priciestFiveYear[1].total.toLocaleString()} over five years) and{" "}
          {priciestFiveYear[2].fee.state} (${priciestFiveYear[2].total.toLocaleString()}) are
          the next most expensive. That is why the calculator above shows 1-year, 3-year
          and 5-year totals: a state that looks cheap on day one can be the most expensive
          by year five.
        </p>
        <p className="mt-3 leading-relaxed text-slate-700">
          To use the five-year figure, enter your state, then compare the 5-year column
          against your home state. If you are choosing between two states, run the same
          comparison in our{" "}
          <Link href="/tools/multi-state-llc-cost-comparator" className="text-[#1769AA] hover:underline">
            multi-state LLC cost comparator
          </Link>
          , which puts up to five states side by side on the same basis.
        </p>
      </section>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">LLC startup cost calculator with registered agent included</h2>
        <p className="mt-3 leading-relaxed text-slate-700">
          The calculator also covers the optional costs that turn a filing fee into a real
          startup budget. Tick the boxes for a registered agent ($50–$300 a year for a
          commercial service, or $0 if you act as your own agent where allowed), a name
          reservation ($10–$50 in most states) and expedited processing. A new LLC&apos;s
          true first-year cost is the state filing fee plus whichever of these you need —
          not the filing fee alone. Our{" "}
          <Link href="/tools/registered-agent-cost-calculator" className="text-[#1769AA] hover:underline">
            registered agent cost calculator
          </Link>{" "}
          breaks the agent part down on its own if you want to compare serving as your own
          agent against hiring a service.
        </p>
      </section>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">Same state, with and without a registered agent</h2>
        <p className="mt-3 leading-relaxed text-slate-700">
          A commercial registered agent is the one optional cost that changes the total most.
          The table below shows the same state two ways: state fees only, and state fees
          plus a typical $125-a-year commercial agent (inside the usual $50–$300 range).
          Acting as your own agent costs $0 where the state allows it.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Year 1, state fees only</th>
                <th className="px-4 py-3 font-medium">Year 1, with $125/yr agent</th>
                <th className="px-4 py-3 font-medium">5 years, state fees only</th>
                <th className="px-4 py-3 font-medium">5 years, with $125/yr agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">
                  <Link href="/llc-cost-by-state/delaware" className="text-[#1769AA] hover:underline">
                    Delaware
                  </Link>
                </td>
                <td className="px-4 py-3">${yearOneTotal("delaware").toLocaleString()}</td>
                <td className="px-4 py-3">${(yearOneTotal("delaware") + agentYear).toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold text-[#102A43]">${fiveYearTotal("delaware").toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold text-[#102A43]">${(fiveYearTotal("delaware") + agentFiveYear).toLocaleString()}</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">
                  <Link href="/llc-cost-by-state/wyoming" className="text-[#1769AA] hover:underline">
                    Wyoming
                  </Link>
                </td>
                <td className="px-4 py-3">${yearOneTotal("wyoming").toLocaleString()}</td>
                <td className="px-4 py-3">${(yearOneTotal("wyoming") + agentYear).toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold text-[#102A43]">${fiveYearTotal("wyoming").toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold text-[#102A43]">${(fiveYearTotal("wyoming") + agentFiveYear).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          State-fee columns come from our verified state data. Agent prices vary by provider;
          compare them on the{" "}
          <Link href="/tools/registered-agent-cost-calculator" className="text-[#1769AA] hover:underline">
            registered agent cost calculator
          </Link>
          .
        </p>
      </section>
            <section className="mt-14 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">
          LLC cost calculator results for popular states
        </h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Year-one and 5-year state-fee totals for the states readers price most
          often, from the same verified data as the calculator above. Open a
          state page for its full fee breakdown and official source links, or
          compare all 51 jurisdictions in the{" "}
          <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
            2027 fee dataset
          </Link>
          .
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Formation fee</th>
                <th className="px-4 py-3 font-medium">Year 1 (state fees)</th>
                <th className="px-4 py-3 font-medium">5-year (state fees)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {["ohio", "florida", "texas", "california", "illinois"].map((slug) => {
                const s = getStateBySlug(slug)!;
                return (
                  <tr key={slug}>
                    <td className="px-4 py-3 font-semibold">
                      <Link href={`/llc-cost-by-state/${slug}`} className="text-[#1769AA] hover:underline">
                        {s.state} LLC cost
                      </Link>
                    </td>
                    <td className="px-4 py-3">${s.formationFee}</td>
                    <td className="px-4 py-3">${yearOneTotal(slug).toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold">${fiveYearTotal(slug).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          California year one assumes a 2027 formation with the reduced
          first-year annual tax. Texas excludes franchise tax above the
          no-tax-due threshold. See{" "}
          <Link href="/how-much-does-it-cost-to-start-an-llc" className="text-[#1769AA] hover:underline">
            how much does an LLC cost
          </Link>{" "}
          for the full breakdown by cost category.
        </p>
      </section>

      <section className="mt-14 max-w-3xl">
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

      <section className="mt-12 max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-[#102A43]">Related cost tools</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/tools/foreign-qualification-cost-calculator" className="text-[#1769AA] hover:underline">
              Foreign Qualification Cost Calculator
            </Link>
          </li>
          <li>
            <Link href="/tools/multi-state-llc-cost-comparator" className="text-[#1769AA] hover:underline">
              Multi-State LLC Cost Comparator
            </Link>
          </li>
          <li>
            <Link href="/tools/registered-agent-cost-calculator" className="text-[#1769AA] hover:underline">
              Registered Agent Cost Calculator
            </Link>
          </li>
        </ul>
      </section>

      <section className="mt-12 max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-[#102A43]">Related educational guides</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/tools/foreign-qualification-cost-calculator" className="text-[#1769AA] hover:underline">
              Foreign Qualification Cost Calculator
            </Link>
          </li>
          <li>
            <Link href="/how-much-does-it-cost-to-start-an-llc" className="text-[#1769AA] hover:underline">
              How Much Does It Cost to Start an LLC in 2026?
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state" className="text-[#1769AA] hover:underline">
              LLC Costs by State table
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
            <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">
              Sources & Methodology
            </Link>
          </li>
        </ul>
      </section>

      <p className="mt-10 max-w-3xl text-xs leading-relaxed text-slate-500">
        Educational information only. Not legal, tax, or financial advice. Always verify the current fee schedule on the official state website before filing. This site is not affiliated with any government agency.
      </p>
    </div>
  );
}
