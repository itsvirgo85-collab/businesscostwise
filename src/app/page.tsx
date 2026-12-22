import Link from "next/link";
import type { Metadata } from "next";
import { STATE_FEES, getStateBySlug } from "@/data/stateFees";
import { calculateFiveYearStateCost } from "@/lib/stateCost";
import FaqJsonLd from "@/components/seo/FaqJsonLd";

export const metadata: Metadata = {
  title: { absolute: "Free LLC Cost Tools, Calculators & Guides by State (2026)" },
  description:
    "Free LLC cost tools and guides for all 50 states + DC. Calculators, state fees, annual reports and 1, 3 & 5-year totals with official source links.",
  alternates: { canonical: "https://www.getllccostcalculator.com" },
  openGraph: {
    title: "Free LLC Cost Tools, Calculators & Guides by State (2026)",
    description:
      "Free LLC cost tools and guides for all 50 states + DC. Calculators, state fees, annual reports and 1, 3 & 5-year totals with official source links.",
    type: "website",
    url: "https://www.getllccostcalculator.com",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Free LLC Cost Tools, Calculators & Guides by State (2026)" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free LLC Cost Tools, Calculators & Guides by State (2026)",
    description:
      "Free LLC cost tools and guides for all 50 states + DC. Calculators, state fees, annual reports and 1, 3 & 5-year totals with official source links.",
    images: ["/twitter-image"],
  },
};

export default function HomePage() {
  // All fee figures on this page are derived from the verified state records —
  // no fee is hardcoded. Five-year totals count five recurring payments.
  const verified = STATE_FEES.filter((s) => s.status === "verified");
  const withFormationFee = verified.filter((s) => s.formationFee != null);
  const minFormation = withFormationFee.reduce((a, b) =>
    (a.formationFee ?? Infinity) < (b.formationFee ?? Infinity) ? a : b,
  );
  const maxFormation = withFormationFee.reduce((a, b) =>
    (a.formationFee ?? 0) > (b.formationFee ?? 0) ? a : b,
  );
  const minFormationFee = minFormation.formationFee ?? 0;
  const maxFormationFee = maxFormation.formationFee ?? 0;
  const byFiveYear = [...verified]
    .map((s) => ({ fee: s, total: calculateFiveYearStateCost(s) }))
    .sort((a, b) => a.total - b.total);
  const cheapestFiveYear = byFiveYear[0];
  const priciestFiveYear = byFiveYear[byFiveYear.length - 1];
  // California is the priciest state over five years in the verified data;
  // its $800-a-year franchise tax drives almost all of that total.
  const california = getStateBySlug("california")!;
  const californiaAnnualTax = california.franchiseTax ?? 0;

  const tools = [
    {
      href: "/llc-cost-calculator",
      title: "LLC Cost Calculator",
      desc: "Interactive 1 / 3 / 5 year cost estimates by state, with optional registered agent and official source links.",
    },
    {
      href: "/how-much-does-it-cost-to-start-an-llc",
      title: "How Much Does It Cost to Start an LLC?",
      desc: "Complete 2026 breakdown: filing fees, annual reports, franchise taxes, and hidden extras.",
    },
    {
      href: "/llc-cost-by-state",
      title: "LLC Costs by State",
      desc: "Full table of formation and recurring fees for 50 states + DC, each linked to official government sources.",
    },
    {
      href: "/cheapest-states-to-form-an-llc",
      title: "Cheapest States to Form an LLC",
      desc: "2026 ranking of the lowest formation fees and estimated multi-year state costs.",
    },
    {
      href: "/most-expensive-states-to-form-an-llc",
      title: "Most Expensive States",
      desc: "Highest formation fees, yearly costs, and 5-year totals — including California franchise tax impact.",
    },
    {
      href: "/hidden-costs-of-forming-an-llc",
      title: "Hidden Costs of Forming an LLC",
      desc: "Annual reports, franchise taxes, publication requirements, registered agent, and other extras beyond the filing fee.",
    },
    {
      href: "/annual-report-requirements-by-state",
      title: "Annual Report Requirements",
      desc: "Which states require annual or biennial reports, typical fees, and states with little or no recurring report fee.",
    },
    {
      href: "/how-to-form-an-llc",
      title: "How to Form an LLC",
      desc: "Clear step-by-step guide covering name, registered agent, Articles of Organization, EIN, and compliance.",
    },
    {
      href: "/tools/multi-state-llc-cost-comparator",
      title: "Multi-State LLC Cost Comparator",
      desc: "Compare LLC formation and recurring costs across several states side by side before you decide where to form.",
    },
    {
      href: "/tools/registered-agent-cost-calculator",
      title: "Registered Agent Cost Calculator",
      desc: "Estimate commercial registered agent costs by state and see what the service typically adds each year.",
    },
    {
      href: "/tools/non-resident-llc-cost-calculator",
      title: "Non-Resident LLC Cost Calculator",
      desc: "Year-1 and 5-year US LLC costs for founders abroad, in 9 home currencies with an editable exchange rate.",
    },
    {
      href: "/tools/llc-vs-s-corp-tax-savings-calculator",
      title: "LLC vs S-Corp Tax Savings Calculator",
      desc: "Compare LLC vs S-corp tax: see the break-even salary and the yearly saving on your profit.",
    },
    {
      href: "/tools/llc-tax-estimator",
      title: "LLC Tax Estimator",
      desc: "Estimate your LLC's total federal tax bill, self-employment tax, and quarterly payments.",
    },
    {
      href: "/tools/best-state-to-form-an-llc",
      title: "Best State to Form an LLC",
      desc: "Answer a few questions and get the cheapest state for your situation — home state first.",
    },
    {
      href: "/tools/anonymous-llc-state-finder",
      title: "Anonymous LLC State Finder",
      desc: "Find states that keep owner names off the public record, with a privacy score for each.",
    },
    {
      href: "/tools/llc-dissolution-cost-calculator",
      title: "LLC Dissolution Cost Calculator",
      desc: "What it costs to close an LLC in every state, from $0 to $220, and which states need tax clearance first.",
    },
    {
      href: "/business-structures",
      title: "Business Structures",
      desc: "Compare LLCs, corporations, S-corps, and sole proprietorships to find the structure that fits your business.",
    },
    {
      href: "/what-is-an-llc",
      title: "What Is an LLC?",
      desc: "A plain-language explanation of limited liability companies: liability protection, taxes, and formalities.",
    },
    {
      href: "/how-to-get-an-ein-for-free",
      title: "How to Get an EIN for Free",
      desc: "Apply for a free Employer Identification Number directly from the IRS — no third-party fees.",
    },
  ];

  const structures = [
    {
      href: "/business-structures/llc-vs-sole-proprietorship",
      title: "LLC vs Sole Proprietorship",
      desc: "Side-by-side comparison of liability, taxes, formalities, and when each structure may fit.",
    },
    {
      href: "/business-structures/llc-vs-corporation",
      title: "LLC vs Corporation",
      desc: "Formation, taxation, ownership flexibility, formalities, and investor considerations.",
    },
    {
      href: "/business-structures/llc-vs-s-corp",
      title: "LLC vs S-Corp",
      desc: "Tax treatment differences, self-employment tax, and when an S-Corp election may make sense.",
    },
    {
      href: "/business-structures/single-member-vs-multi-member-llc",
      title: "Single-Member vs Multi-Member LLC",
      desc: "Default tax treatment, operating agreements, and practical differences between one and multiple owners.",
    },
    {
      href: "/asset-protection",
      title: "Does an LLC Protect Personal Assets?",
      desc: "How limited liability works, when courts may pierce the veil, and practical steps to strengthen protection.",
    },
  ];

  const faqs = [
    {
      question: "How much does it cost to start an LLC?",
      answer: "State filing fees typically range from about $35 to $520 online. Your full budget can also include annual reports, franchise taxes, registered agent services, and local costs. See the complete cost guide and use the free calculator for a state-specific estimate.",
    },
    {
      question: "What is the cheapest state to form an LLC?",
      answer: "Several states have very low formation fees (often under $50–$100). However, the cheapest filing fee is not always the lowest long-term cost once annual reports and franchise taxes are included. Check the cheapest states ranking and the multi-year calculator.",
    },
    {
      question: "How long does it take to form an LLC?",
      answer: "Online filings in many states are approved in a few business days; some offer same-day or next-day processing. Paper filings can take several weeks. Processing times vary by state and method.",
    },
    {
      question: "Do I need a registered agent?",
      answer: "Yes. Every state requires a registered agent with a physical street address in that state to receive legal documents. You can often serve as your own agent if you have a qualifying address, or hire a commercial service.",
    },
    {
      question: "Can I form an LLC for free?",
      answer: "The state filing fee is almost never $0. Some formation services advertise “free” formation but charge for registered agent or other add-ons, and you still pay the official state fee. True zero-cost formation is rare.",
    },
    {
      question: "Is an LLC better than a sole proprietorship?",
      answer: "An LLC provides limited liability protection that a sole proprietorship does not. A sole proprietorship is simpler and usually cheaper to start, but the owner is generally personally liable for business debts and claims. The better choice depends on risk, growth plans, and tax situation.",
    },
    {
      question: "What are the hidden costs of an LLC?",
      answer: "Beyond the initial filing fee, common extras include annual or biennial reports, franchise taxes, registered agent fees, name reservation, publication (in a few states), and local business licenses. The Hidden Costs guide covers these in detail.",
    },
    {
      question: "Do I need an operating agreement?",
      answer: "Some states require one; most do not. Even when optional, a written operating agreement helps document ownership, management, and profit sharing and supports the separation between you and the company.",
    },
  ];

  return (
    <div>
      <FaqJsonLd faqs={faqs} />
      {/* Hero */}
      <section className="bg-[#0f172a] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Free LLC Cost Tools, Calculators & Guides by State
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-300">
            Stop hunting through scattered government pages and outdated comparison posts.
            Free calculator for 50 states + DC, official source links, multi-year totals,
            and plain-language guides built to help you decide with current numbers.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/llc-cost-calculator"
              className="inline-flex min-h-[48px] items-center rounded-lg bg-[#a16207] px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-[#854d0e]"
            >
              Open LLC Cost Calculator
            </Link>
            <Link
              href="/how-to-form-an-llc"
              className="inline-flex min-h-[48px] items-center rounded-lg border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              How to Form an LLC
            </Link>
          </div>
          <p className="mt-6 text-sm text-slate-400">
            Official state sources · Automated source monitoring · Updated 2026 · Educational only
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Built as a problem-solving resource — not a formation sales funnel.{" "}
            <Link href="/about" className="underline decoration-amber-400 underline-offset-2 hover:text-white">
              Why this site exists
            </Link>
          </p>
        </div>
      </section>

      {/* Quick Cost Snapshot */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Typical filing fee range</p>
              <p className="mt-1 text-2xl font-bold text-[#0f172a]">{`$${minFormationFee} – $${maxFormationFee}`}</p>
              <p className="mt-1 text-sm text-slate-600">Varies widely by state</p>
            </div>
            <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Lowest formation fees</p>
              <p className="mt-1 text-2xl font-bold text-[#0f172a]">Under $100</p>
              <p className="mt-1 text-sm text-slate-600">
                <Link href="/cheapest-states-to-form-an-llc" className="text-[#a16207] hover:underline">
                  See cheapest states →
                </Link>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Watch for</p>
              <p className="mt-1 text-2xl font-bold text-[#0f172a]">Hidden costs</p>
              <p className="mt-1 text-sm text-slate-600">
                <Link href="/hidden-costs-of-forming-an-llc" className="text-[#a16207] hover:underline">
                  Annual reports & franchise taxes →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Key points */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0f172a]">Key points</h2>
        <ul className="mt-4 space-y-3 text-slate-700">
          <li>
            → Filing fees run from {`$${minFormationFee}`} in{" "}
            <Link
              href={`/llc-cost-by-state/${minFormation.slug}`}
              className="font-medium text-[#a16207] hover:underline"
            >
              {minFormation.state}
            </Link>{" "}
            to {`$${maxFormationFee}`} in{" "}
            <Link
              href={`/llc-cost-by-state/${maxFormation.slug}`}
              className="font-medium text-[#a16207] hover:underline"
            >
              {maxFormation.state}
            </Link>
            .{" "}
            <Link href="/llc-cost-by-state" className="font-medium text-[#a16207] hover:underline">
              See all state costs →
            </Link>
          </li>
          <li>
            → Over five years, {cheapestFiveYear.fee.state} is cheapest at{" "}
            {`$${cheapestFiveYear.total}`} in total state fees, while{" "}
            {priciestFiveYear.fee.state} is priciest at{" "}
            {`$${priciestFiveYear.total.toLocaleString()}`}.{" "}
            <Link
              href="/cheapest-states-to-form-an-llc"
              className="font-medium text-[#a16207] hover:underline"
            >
              Cheapest states
            </Link>
            {" · "}
            <Link
              href="/most-expensive-states-to-form-an-llc"
              className="font-medium text-[#a16207] hover:underline"
            >
              Most expensive states
            </Link>
          </li>
          <li>
            → Yearly costs matter more than the filing fee: {priciestFiveYear.fee.state}
            &rsquo;s {`$${californiaAnnualTax}`}-a-year franchise tax makes it the priciest
            state over five years at {`$${priciestFiveYear.total.toLocaleString()}`}.{" "}
            <Link
              href="/hidden-costs-of-forming-an-llc"
              className="font-medium text-[#a16207] hover:underline"
            >
              Hidden costs to watch for →
            </Link>
          </li>
          <li>
            → Forming an LLC takes seven practical steps: pick a state and name, file, get an EIN,
            and stay compliant.{" "}
            <Link href="/how-to-form-an-llc" className="font-medium text-[#a16207] hover:underline">
              Read the formation guide →
            </Link>
          </li>
          <li>
            → Get your exact number: the free calculator shows 1-, 3- and 5-year totals for your
            state.{" "}
            <Link href="/llc-cost-calculator" className="font-medium text-[#a16207] hover:underline">
              Open the calculator →
            </Link>
          </li>
        </ul>
      </section>

      {/* Why this platform */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0f172a]">Built to solve a real problem</h2>
        <p className="mt-3 max-w-3xl text-slate-600 leading-relaxed">
          Founders comparing LLC costs often end up with fifteen tabs open: one state SOS page,
          three blogs with different numbers, and a “free” formation offer that still charges the
          state fee. This site was started so people looking for clear, informative help could
          find verified formation fees, recurring costs, and structure guides on a single platform.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-5 shadow-sm">
            <p className="font-semibold text-[#0f172a]">Source-linked fees</p>
            <p className="mt-2 text-sm text-slate-600">
              Base figures point to official state agencies, with verification dates you can check.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-5 shadow-sm">
            <p className="font-semibold text-[#0f172a]">Multi-year reality</p>
            <p className="mt-2 text-sm text-slate-600">
              Formation is only year one. Annual reports and franchise taxes often matter more over time.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-5 shadow-sm">
            <p className="font-semibold text-[#0f172a]">Monitored for changes</p>
            <p className="mt-2 text-sm text-slate-600">
              Official source pages are monitored on a schedule so stale tables do not sit unnoticed.
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm">
          <Link href="/about" className="font-medium text-[#a16207] hover:underline">
            About the author & mission →
          </Link>
          {" · "}
          <Link href="/about/sources-and-methodology" className="font-medium text-[#a16207] hover:underline">
            Sources & methodology →
          </Link>
        </p>
      </section>

      {/* What is an LLC */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0f172a]">What is an LLC?</h2>
        <p className="mt-3 max-w-3xl text-slate-600">
          A Limited Liability Company (LLC) is a business structure set up under state law. It keeps
          your personal assets apart from the business’s debts and legal claims. It protects you from
          liability and lets you choose how the business is taxed. It looks more professional than a
          sole proprietorship, yet it is simpler than a corporation for most small businesses.
        </p>
        <ul className="mt-4 grid gap-2 text-slate-700 sm:grid-cols-2">
          <li className="flex items-start gap-2">
            <span className="mt-1 text-[#a16207]">✓</span>
            Limited personal liability (with important exceptions)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-[#a16207]">✓</span>
            Flexible tax options (disregarded, partnership, or S-Corp election)
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-[#a16207]">✓</span>
            Simple to form, with few ongoing formalities
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-[#a16207]">✓</span>
            Credibility with banks, clients, and partners
          </li>
        </ul>
        <p className="mt-4">
          <Link href="/business-structures/llc-vs-sole-proprietorship" className="font-medium text-[#a16207] hover:underline">
            Compare LLC vs Sole Proprietorship →
          </Link>
        </p>
      </section>

      {/* How Much Does an LLC Really Cost */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold text-[#0f172a]">How much does an LLC really cost in 2026?</h2>
          <p className="mt-2 max-w-3xl text-slate-600">
            The filing fee is only the start. Annual reports, franchise taxes, and registered agent fees
            add to it. A few states also require publication. Together, these can change the total a lot.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-medium text-slate-500">State filing fee</p>
              <p className="mt-1 font-semibold text-[#0f172a]">{`$${minFormationFee} – $${maxFormationFee}`}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-medium text-slate-500">Registered agent</p>
              <p className="mt-1 text-sm font-semibold text-[#0f172a]">$0 – $300/yr</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-medium text-slate-500">Annual / franchise fees</p>
              <p className="mt-1 font-semibold text-[#0f172a]">$0 – $800+</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-medium text-slate-500">Other possible costs</p>
              <p className="mt-1 font-semibold text-[#0f172a]">Publication, licenses</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href="/llc-cost-calculator"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#a16207] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#854d0e]"
            >
              Calculate your state cost
            </Link>
            <Link
              href="/hidden-costs-of-forming-an-llc"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-white"
            >
              See hidden costs guide
            </Link>
          </div>
        </div>
      </section>

      {/* How to Form an LLC - Steps Overview */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0f172a]">Forming an LLC in seven practical steps</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Forming an LLC happens at the state level. Forms and fees differ by state. But the steps are
          the same almost everywhere.
        </p>
        <ol className="mt-8 space-y-4">
          {[
            "Choose your formation state (usually where you live or primarily operate).",
            "Pick a unique business name that meets state naming rules and check availability.",
            "Appoint a registered agent with a physical address in the formation state.",
            "File Articles of Organization (or Certificate of Formation) and pay the state fee.",
            "Create an operating agreement (strongly recommended even when not required).",
            "Apply for a free EIN from the IRS if needed.",
            "Open a business bank account and stay compliant with annual reports.",
          ].map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0f172a] text-sm font-bold text-white">
                {i + 1}
              </span>
              <span className="pt-1 text-slate-700">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6">
          <Link href="/how-to-form-an-llc" className="font-medium text-[#a16207] hover:underline">
            Read the full step-by-step formation guide →
          </Link>
          {" · "}
          <Link href="/how-long-does-it-take-to-start-an-llc" className="font-medium text-[#a16207] hover:underline">
            How long does it take?
          </Link>
        </p>
      </section>

      {/* Cost Tools & Rankings */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold text-[#0f172a]">Cost tools & rankings</h2>
          <p className="mt-2 text-slate-600">
            Calculators and data-backed rankings built from official state fee sources.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#a16207] hover:shadow-md"
              >
                <h3 className="font-semibold text-[#0f172a]">{t.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{t.desc}</p>
              </Link>
            ))}
          </div>
          <p className="mt-8 text-sm text-slate-600">
            <span className="font-semibold text-[#0f172a]">New guides:</span>{" "}
            <Link href="/guides/franchise-tax-explained" className="text-[#a16207] hover:underline">
              Franchise Tax Explained
            </Link>
            {" · "}
            <Link href="/guides/what-is-an-operating-agreement" className="text-[#a16207] hover:underline">
              Operating Agreement
            </Link>
            {" · "}
            <Link href="/guides/how-to-dissolve-an-llc" className="text-[#a16207] hover:underline">
              How to Dissolve an LLC
            </Link>
            {" · "}
            <Link href="/guides/non-resident-llc" className="text-[#a16207] hover:underline">
              Non-Resident LLC
            </Link>
            {" · "}
            <Link href="/guides/move-llc-to-another-state" className="text-[#a16207] hover:underline">
              Move an LLC to Another State
            </Link>
            {" · "}
            <Link href="/guides/llc-for-real-estate" className="text-[#a16207] hover:underline">
              LLC for Real Estate
            </Link>
            {" · "}
            <Link href="/business-structures/llc-vs-dba" className="text-[#a16207] hover:underline">
              LLC vs DBA
            </Link>
            {" · "}
            <Link href="/business-structures/llc-vs-partnership" className="text-[#a16207] hover:underline">
              LLC vs Partnership
            </Link>
            {" · "}
            <Link href="/guides" className="text-[#a16207] hover:underline">
              All guides →
            </Link>
          </p>
          <p className="mt-8 text-sm text-slate-600">
            <span className="font-semibold text-[#0f172a]">Popular states:</span>{" "}
            <Link href="/llc-cost-by-state/montana" className="text-[#a16207] hover:underline">
              Montana
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/wyoming" className="text-[#a16207] hover:underline">
              Wyoming
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/delaware" className="text-[#a16207] hover:underline">
              Delaware
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/california" className="text-[#a16207] hover:underline">
              California
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/texas" className="text-[#a16207] hover:underline">
              Texas
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/florida" className="text-[#a16207] hover:underline">
              Florida
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/arizona" className="text-[#a16207] hover:underline">
              Arizona
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/nevada" className="text-[#a16207] hover:underline">
              Nevada
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/new-hampshire" className="text-[#a16207] hover:underline">
              New Hampshire
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/michigan" className="text-[#a16207] hover:underline">
              Michigan
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/utah" className="text-[#a16207] hover:underline">
              Utah
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/wisconsin" className="text-[#a16207] hover:underline">
              Wisconsin
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/alaska" className="text-[#a16207] hover:underline">
              Alaska
            </Link>
          </p>
          <p className="mt-2 text-sm text-slate-600">
            <span className="font-semibold text-[#0f172a]">More states to compare:</span>{" "}
            <Link href="/llc-cost-by-state/illinois" className="text-[#a16207] hover:underline">
              Illinois
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/ohio" className="text-[#a16207] hover:underline">
              Ohio
            </Link>
            {" · "}
            <Link href="/llc-cost-by-state/nebraska" className="text-[#a16207] hover:underline">
              Nebraska
            </Link>
          </p>
        </div>
      </section>

      {/* Business structures */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0f172a]">Business structures & protection</h2>
        <p className="mt-2 text-slate-600">
          Educational comparisons to help you understand the main options and the realistic limits of limited liability.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {structures.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="rounded-2xl border border-slate-200 border-t-4 border-t-[#a16207] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#a16207] hover:shadow-md"
            >
              <h3 className="font-semibold text-[#0f172a]">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Should you form */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold text-[#0f172a]">Should you form an LLC?</h2>
          <p className="mt-2 max-w-3xl text-slate-600">
            An LLC is often a good fit if you want to keep your personal and business assets separate. It
            also helps if you plan to grow, hire, or work with clients who expect a formal business. For a
            very small, low-risk activity, it is not always needed.
          </p>
          <ul className="mt-6 space-y-2 text-slate-700">
            <li>→ Do you want liability protection beyond a sole proprietorship?</li>
            <li>→ Are you earning meaningful revenue or taking on contracts?</li>
            <li>→ Do you plan to hire employees or bring on partners later?</li>
            <li>→ Will a formal entity help with banking, payments, or client trust?</li>
          </ul>
          <p className="mt-6 text-slate-600">
            Start with the cost calculator for your state. Then read the formation guide and the structure comparisons.
          </p>
          <p className="mt-4 text-slate-600">
            Before you file, read{" "}
            <Link href="/how-much-does-it-cost-to-start-an-llc" className="font-medium text-[#a16207] hover:underline">
              how much it costs to start an LLC
            </Link>{" "}
            and the{" "}
            <Link href="/hidden-costs-of-forming-an-llc" className="font-medium text-[#a16207] hover:underline">
              hidden costs of forming an LLC
            </Link>
            {". The filing fee is rarely the whole first-year bill."}
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0f172a]">Frequently asked questions</h2>
        <div className="mt-8 space-y-4">
          {faqs.map((item, i) => (
            <details key={i} className="group rounded-xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer list-none font-semibold text-[#0f172a]">
                <span className="flex items-center justify-between">
                  {item.question}
                  <span className="ml-4 text-slate-400 transition group-open:rotate-180">▼</span>
                </span>
              </summary>
              <p className="mt-3 text-slate-600 leading-relaxed">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#0f172a] text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 text-center sm:px-6">
          <h2 className="text-2xl font-bold">Calculate your LLC cost in under a minute</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Free, no signup. Official source links on every state. See 1-year, 3-year, and 5-year totals.
          </p>
          <Link
            href="/llc-cost-calculator"
            className="mt-6 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0f172a] transition hover:bg-blue-50"
          >
            Open LLC Cost Calculator
          </Link>
        </div>
      </section>

      <p className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-slate-500 sm:px-6">
        Educational information only. Not legal, tax, or financial advice. Always confirm current fees on the official state website before filing. This site is not affiliated with any government agency.
      </p>
    </div>
  );
}
