import type { Metadata } from "next";
import Link from "next/link";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import LlcVsSoleDecisionTool from "@/components/calculators/LlcVsSoleDecisionTool";
import { STATE_FEES } from "@/data/stateFees";
import { calculateFiveYearStateCost, calculateRecurringStateFees } from "@/lib/stateCost";

export const metadata: Metadata = {
  title: { absolute: "LLC vs Sole Proprietorship (2026)" },
  description:
    "LLC vs sole proprietorship compared: liability, taxes, formation cost and ongoing requirements — and when each structure makes sense for your business.",
  alternates: { canonical: "/business-structures/llc-vs-sole-proprietorship" },
  openGraph: {
    title: "LLC vs Sole Proprietorship (2026)",
    description:
      "LLC vs sole proprietorship compared: liability, taxes, formation cost and ongoing requirements — and when each structure makes sense for your business.",
    type: "article",
    url: "/business-structures/llc-vs-sole-proprietorship",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "LLC vs Sole Proprietorship (2026)" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LLC vs Sole Proprietorship (2026)",
    description:
      "LLC vs sole proprietorship compared: liability, taxes, formation cost and ongoing requirements — and when each structure makes sense for your business.",
    images: ["/twitter-image"],
  },
};

export default function LLCvsSolePropPage() {
  // State-level cost figures, all derived from the verified fee data —
  // no state fee is hardcoded anywhere on this page.
  const verified = STATE_FEES.filter((s) => s.status === "verified" && s.formationFee != null);
  const byFormation = [...verified].sort((a, b) => (a.formationFee ?? 999) - (b.formationFee ?? 999));
  const minFormation = byFormation[0]?.formationFee ?? 0;
  const maxFormation = byFormation[byFormation.length - 1]?.formationFee ?? 0;
  const cheapestFive = byFormation.slice(0, 5);
  const priciestFive = [...verified]
    .sort((a, b) => calculateFiveYearStateCost(b) - calculateFiveYearStateCost(a))
    .slice(0, 5);
  // Cheapest five to form + priciest five over five years, deduplicated.
  const tableStates = Array.from(
    new Map([...cheapestFive, ...priciestFive].map((s) => [s.slug, s])).values(),
  );
  const california = verified.find((s) => s.slug === "california");

  const faqs = [
    {
      question: "Is an LLC better than a sole proprietorship?",
      answer:
        "An LLC provides limited liability protection that a sole proprietorship does not. A sole proprietorship is simpler and usually cheaper to start, but the owner is generally personally liable for business debts and claims. The better choice depends on your risk level, growth plans, and tax situation.",
    },
    {
      question: "Does a sole proprietorship cost anything to form?",
      answer:
        "Usually there is no state formation filing fee for a sole proprietorship. You may still need local business licenses, a DBA (doing business as / trade name) registration, or industry-specific permits depending on your city and activity.",
    },
    {
      question: "Can I switch from sole proprietorship to LLC later?",
      answer:
        "Yes. Many owners start as sole proprietors and form an LLC later. You will need to file formation documents with the state, obtain a new EIN in most cases, open a business bank account in the LLC’s name, and update contracts, licenses, and payment processors.",
    },
    {
      question: "Does an LLC always protect personal assets?",
      answer:
        "No. Limited liability can fail if you mix personal and business finances, undercapitalize the company, commit fraud, or sign personal guarantees. Proper formalities and adequate insurance remain important. See our asset protection guide for more detail.",
    },
    {
      question: "How are taxes different between an LLC and a sole proprietorship?",
      answer:
        "A sole proprietorship is always taxed on the owner’s personal return (usually Schedule C). A single-member LLC is also disregarded by default and taxed the same way. The main tax difference appears if you elect S-Corp taxation for the LLC or if the LLC has multiple members.",
    },
    {
      question: "Which is better for freelancers or consultants?",
      answer:
        "Many freelancers start as sole proprietors because it is simple. An LLC becomes more attractive once revenue grows, liability risk increases, or clients begin preferring to contract with a formal entity.",
    },
    {
      question: "Do I need an operating agreement for a sole proprietorship?",
      answer:
        "No. An operating agreement is an internal document for an LLC. Sole proprietors do not have one because there is no separate entity.",
    },
    {
      question: "Can a sole proprietorship have employees?",
      answer:
        "Yes. A sole proprietor can hire employees. However, the owner remains personally liable for business obligations, including employment-related claims in many situations.",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <FaqJsonLd faqs={faqs} />

      <Breadcrumbs
        items={[
          { name: "Home", item: "/" },
          { name: "Guides", item: "/guides" },
          { name: "Business Structures", item: "/business-structures" },
          {
            name: "LLC vs Sole Proprietorship",
            item: "/business-structures/llc-vs-sole-proprietorship",
          },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
        LLC vs Sole Proprietorship: Key Differences (2026)
      </h1>

      <p className="mt-4 text-lg text-slate-600 leading-relaxed">
        Both structures are common for small U.S. businesses and solopreneurs. An LLC is a separate legal entity created under state law. A sole proprietorship is simply you doing business in your own name (or under a trade name). This page compares the practical differences so you can decide which fits your situation.
      </p>

      <p className="mt-3 text-slate-600 leading-relaxed">
        Educational information only — not legal or tax advice. State rules and individual circumstances vary.
      </p>

      <p className="mt-3 text-sm text-slate-500">
        Reviewed Dec 2026 · State fee figures on this page are drawn from the site&apos;s verified state fee data.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/llc-cost-calculator"
          className="rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1769AA]"
        >
          Check LLC formation cost
        </Link>
        <Link
          href="/what-is-an-llc"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          What is an LLC?
        </Link>
        <Link
          href="/how-to-form-an-llc"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          How to form an LLC
        </Link>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">Side-by-side comparison</h2>
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Topic</th>
                <th className="px-4 py-3 font-medium">Sole Proprietorship</th>
                <th className="px-4 py-3 font-medium">LLC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <tr>
                <td className="px-4 py-3 font-medium text-[#102A43]">Formation</td>
                <td className="px-4 py-3">Usually no state formation filing (may need local licenses or DBA)</td>
                <td className="px-4 py-3">State Articles of Organization (or equivalent) + filing fee required</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#102A43]">Separate legal entity</td>
                <td className="px-4 py-3">No — business and owner are the same</td>
                <td className="px-4 py-3">Yes — the LLC is a distinct entity</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#102A43]">Personal liability</td>
                <td className="px-4 py-3">Owner is generally personally liable for business debts and claims</td>
                <td className="px-4 py-3">Limited liability for members (subject to important exceptions)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#102A43]">Federal income tax (default)</td>
                <td className="px-4 py-3">Reported on owner’s personal return (Schedule C)</td>
                <td className="px-4 py-3">Single-member LLC usually disregarded; multi-member usually partnership</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#102A43]">Ongoing state filings</td>
                <td className="px-4 py-3">Often fewer entity-level reports</td>
                <td className="px-4 py-3">Annual or biennial reports and possible franchise taxes in many states</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#102A43]">Administrative complexity</td>
                <td className="px-4 py-3">Generally simpler</td>
                <td className="px-4 py-3">More formalities (operating agreement, separate records, compliance)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#102A43]">Credibility with banks & clients</td>
                <td className="px-4 py-3">Lower in many cases</td>
                <td className="px-4 py-3">Often higher — formal entity preferred by many counterparties</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#102A43]">Ability to add owners later</td>
                <td className="px-4 py-3">Requires changing structure</td>
                <td className="px-4 py-3">Easier — can admit new members under the operating agreement</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">Personal liability — the biggest practical difference</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          In a sole proprietorship there is no legal separation between you and the business. If the business is sued or cannot pay its debts, creditors can generally pursue your personal assets.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          An LLC creates a separate legal entity. When properly formed and maintained, this separation usually protects members’ personal assets from ordinary business liabilities. Protection is not absolute. Mixing personal and business money, failing to maintain the LLC, fraud, or personal guarantees can expose personal assets. See{" "}
          <Link href="/asset-protection" className="text-[#1769AA] hover:underline">
            does an LLC protect personal assets
          </Link>
          .
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="font-semibold text-[#102A43]">Worked example: what a $12,000 claim can reach</h3>
          <p className="mt-2 text-sm text-slate-700 leading-relaxed">
            Suppose a freelance designer signs a $12,000 client contract, misses the deadline, and
            the client claims $12,000 for the delay. As a sole proprietor, the claim is against the
            owner personally — the $12,000, plus any costs of dealing with the claim, can be
            pursued from personal savings. As a properly maintained LLC, the same claim is
            generally against the LLC&apos;s own funds, not the owner&apos;s personal savings.
          </p>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            This is an illustration with made-up numbers, not a prediction: real outcomes depend on
            the facts, the contract, and state rules. It shows why the liability difference is a
            cost question, not just a legal one.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">Formation cost and ongoing cost</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          A sole proprietorship usually has no state formation filing fee. An LLC always requires a
          state filing fee (from ${minFormation} to ${maxFormation} depending on the state) and
          often annual or biennial reports plus possible franchise taxes.
        </p>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Over several years the recurring costs of an LLC can exceed the initial filing fee,
          especially in states like California, where the minimum annual franchise tax is
          ${california?.franchiseTax} a year. Use the free calculator to see realistic multi-year
          totals for your state.
        </p>
        <p className="mt-4">
          <Link href="/how-much-does-it-cost-to-start-an-llc" className="font-medium text-[#1769AA] hover:underline">
            Full LLC cost breakdown →
          </Link>
          {" · "}
          <Link href="/llc-cost-calculator" className="font-medium text-[#1769AA] hover:underline">
            Cost calculator →
          </Link>
        </p>

        <h3 className="mt-8 text-lg font-semibold text-[#102A43]">
          What it costs by state: LLC vs $0 sole proprietorship
        </h3>
        <p className="mt-2 text-slate-700 leading-relaxed">
          An LLC&apos;s cost depends entirely on the state. The table below shows the five cheapest
          states to form in and the five most expensive states over five years — all figures from
          the site&apos;s verified state fee data. A sole proprietorship has a $0 state formation
          fee and $0 yearly state fees in every state.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">State</th>
                <th className="px-4 py-3 font-medium">Formation fee</th>
                <th className="px-4 py-3 font-medium">Avg. yearly recurring</th>
                <th className="px-4 py-3 font-medium">5-year total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {tableStates.map((s) => (
                <tr key={s.slug}>
                  <td className="px-4 py-3 font-medium text-[#102A43]">
                    <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                      {s.state}
                    </Link>
                  </td>
                  <td className="px-4 py-3">${s.formationFee}</td>
                  <td className="px-4 py-3">${Math.round(calculateRecurringStateFees(s, 5) / 5)}</td>
                  <td className="px-4 py-3">${calculateFiveYearStateCost(s).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          Yearly recurring is the average over five years (annual reports plus franchise taxes
          where they apply). See the full 50-state table on{" "}
          <Link href="/llc-cost-by-state" className="font-medium text-[#1769AA] hover:underline">
            LLC cost by state
          </Link>
          .{" "}
          <Link href="/llc-cost-calculator" className="font-medium text-[#1769AA] hover:underline">
            What it costs you in your state →
          </Link>
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">When people choose an LLC</h2>
        <ul className="mt-4 space-y-2 text-slate-700">
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> They want clearer separation between personal and business assets.</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> Revenue or contract size is growing and liability risk is higher.</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> They plan to add partners or raise money later.</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> Banks, payment processors, or clients prefer dealing with a formal entity.</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> They want the option to elect S-Corp taxation in the future.</li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">When a sole proprietorship may still be enough</h2>
        <ul className="mt-4 space-y-2 text-slate-700">
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> The activity is very small, low-risk, and temporary.</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> Liability exposure is minimal and insurance can cover the main risks.</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> You want to avoid formation fees and annual report obligations for now.</li>
          <li className="flex gap-2"><span className="text-[#1769AA]">→</span> You plan to test the business idea before investing in a formal entity.</li>
        </ul>
        <p className="mt-4 text-slate-700 leading-relaxed">
          Many owners start as sole proprietors and convert to an LLC later when the risk or revenue justifies the cost and paperwork.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">Which one fits you? Answer 4 questions</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Four short questions, based on the comparison above. Your answers point to the structure
          that fits your situation — liability, cost, paperwork, and growth.
        </p>
        <div className="mt-6">
          <LlcVsSoleDecisionTool minFormation={minFormation} maxFormation={maxFormation} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#102A43]">Tax treatment — more similar than many people expect</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          By default, a sole proprietorship and a single-member LLC are both taxed on the owner’s personal return. The big tax differences appear when:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
          <li>The LLC has multiple members (partnership taxation), or</li>
          <li>The LLC elects to be taxed as an S-Corporation or C-Corporation.</li>
        </ul>
        <p className="mt-3 text-slate-700 leading-relaxed">
          The S-Corp election is sometimes used to reduce self-employment taxes once the business is profitable enough to justify payroll formalities. See{" "}
          <Link href="/business-structures/llc-vs-s-corp" className="text-[#1769AA] hover:underline">
            LLC vs S-Corp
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

      <section className="mt-12 rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-[#102A43]">Related guides</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 text-sm">
          <Link href="/business-structures" className="text-[#1769AA] hover:underline">All business structures</Link>
          <Link href="/what-is-an-llc" className="text-[#1769AA] hover:underline">What is an LLC?</Link>
          <Link href="/how-to-form-an-llc" className="text-[#1769AA] hover:underline">How to Form an LLC</Link>
          <Link href="/how-much-does-it-cost-to-start-an-llc" className="text-[#1769AA] hover:underline">How Much Does It Cost to Start an LLC?</Link>
          <Link href="/business-structures/llc-vs-corporation" className="text-[#1769AA] hover:underline">LLC vs Corporation</Link>
          <Link href="/business-structures/llc-vs-s-corp" className="text-[#1769AA] hover:underline">LLC vs S-Corp</Link>
          <Link href="/asset-protection" className="text-[#1769AA] hover:underline">Does an LLC Protect Personal Assets?</Link>
          <Link href="/business-structures/single-member-vs-multi-member-llc" className="text-[#1769AA] hover:underline">Single-Member vs Multi-Member LLC</Link>
          <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">LLC Cost Calculator</Link>
        </div>
      </section>

      <p className="mt-10 text-xs leading-relaxed text-slate-500">
        This comparison is educational. State rules, tax elections, and individual circumstances vary. Consult a qualified attorney or tax professional for advice specific to your situation. This site is not affiliated with any government agency.
      </p>
    </div>
  );
}
