import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import ArticleJsonLd from "@/components/seo/ArticleJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import CountryGuideLinks from "@/components/CountryGuideLinks";

export const metadata: Metadata = {
  title: { absolute: "What Is a Franchise Tax? Which States Charge It? (2026)" },
  description:
    "A franchise tax is a fee for the privilege of doing business in a state — not an income tax. See which states charge one, how much, and which LLCs owe $0.",
  alternates: { canonical: "/guides/franchise-tax-explained" },
  openGraph: {
    title: "What Is a Franchise Tax? Which States Charge It? (2026)",
    description:
      "A franchise tax is a fee for the privilege of doing business in a state — not an income tax. See which states charge one, how much, and which LLCs owe $0.",
    type: "website",
    url: "/guides/franchise-tax-explained",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "What Is a Franchise Tax? Which States Charge It? (2026)" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "What Is a Franchise Tax? Which States Charge It? (2026)",
    description:
      "A franchise tax is a fee for the privilege of doing business in a state — not an income tax. See which states charge one, how much, and which LLCs owe $0.",
    images: ["/twitter-image"],
  },
};

export default function FranchiseTaxPage() {
  const faqs = [
    {
      question: "What is a franchise tax?",
      answer:
        "A franchise tax is a fee a state charges a business for the privilege of existing and operating there. It is not an income tax and not a sales tax — you can owe it even in a year when the business makes no profit. Some states charge a flat amount; others base it on revenue, capital, or net worth.",
    },
    {
      question: "Which states charge a franchise tax on LLCs?",
      answer:
        "Only a handful charge a flat or minimum franchise-style tax on LLCs: Delaware ($400 per year), California ($800 per year, reduced to $400 in the first taxable year for LLCs whose first taxable year begins in 2027–2029 under SB 122), Rhode Island ($400 per year), Kentucky (a $175 per year minimum Limited Liability Entity Tax), Arkansas ($150 per year), and Tennessee (a minimum of about $100 per year). Texas charges a franchise tax based on revenue, but most small LLCs owe $0 because of its no-tax-due revenue threshold ($2.65 million for 2026–2027). Most other states charge $0 franchise tax and instead charge an annual report fee — or nothing at all.",
    },
    {
      question: "Is Delaware's franchise tax $300 or $400?",
      answer:
        "$400 for tax year 2026. Delaware raised the annual tax for LLCs from $300 to $400 under House Bill 400, signed 21 May 2026, first payable by 1 June 2027. Many older guides still say $300 — they are out of date.",
    },
    {
      question: "Does Texas charge franchise tax on LLCs?",
      answer:
        "Yes, but most small LLCs owe $0. For 2026–2027 the Comptroller's no-tax-due threshold is $2.65 million in annualized total revenue; at or below it no franchise tax is due and no No Tax Due Report is required, though a Public or Ownership Information Report still is. Check the Comptroller's current threshold before assuming you owe anything.",
    },
    {
      question: "What is the difference between a franchise tax and an annual report fee?",
      answer:
        "A franchise tax is a charge for the privilege of doing business in the state. An annual report fee is a charge for filing the yearly report that keeps the LLC in good standing. Some states charge one, some charge both, and some charge neither. Delaware LLCs pay the $400 annual tax and file no annual report; California LLCs pay the $800 annual tax ($400 in the first taxable year for first taxable years beginning in 2027–2029) and also file a Statement of Information.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <FaqJsonLd faqs={faqs} />
      <ArticleJsonLd
        headline="What Is a Franchise Tax? Which States Charge It? (2026)"
        description="A franchise tax is a fee for the privilege of doing business in a state — not an income tax. See which states charge one, how much, and which LLCs owe $0."
        datePublished="2026-11-15"
        dateModified="2026-12-14"
        url="https://www.getllccostcalculator.com/guides/franchise-tax-explained"
      />

      <Breadcrumbs
        items={[
          { name: "Home", item: "/" },
          { name: "Guides", item: "/guides" },
          { name: "What Is a Franchise Tax?", item: "/guides/franchise-tax-explained" },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
        What Is a Franchise Tax? Which States Charge It?
      </h1>

      <p className="mt-4 max-w-3xl text-lg text-slate-600 leading-relaxed">
        “Franchise tax” sounds like something only fast-food chains pay. It is not. It is a state fee for the privilege of doing business there — and for LLCs in a few states, it is the single biggest recurring cost, larger than the annual report fee.
      </p>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">States with a flat franchise tax on LLCs</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left">
                <th className="py-2 pr-4 font-semibold text-[#102A43]">State</th>
                <th className="py-2 pr-4 font-semibold text-[#102A43]">Annual franchise tax</th>
                <th className="py-2 font-semibold text-[#102A43]">Notes</th>
              </tr>
            </thead>
            <tbody className="text-slate-700">
              <tr className="border-b border-slate-100"><td className="py-2 pr-4 font-medium">California</td><td className="py-2 pr-4">$800 / year</td><td className="py-2">$400 in the first taxable year if it begins in 2027–2029 (SB 122, per the <a href="https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/" target="_blank" rel="noopener noreferrer" className="underline">California Franchise Tax Board</a>); plus a Statement of Information every 2 years</td></tr>
              <tr className="border-b border-slate-100"><td className="py-2 pr-4 font-medium">Delaware</td><td className="py-2 pr-4">$400 / year</td><td className="py-2">Raised from $300 for tax year 2026; no annual report (<a href="https://corp.delaware.gov/alt-entitytaxinstructions/" target="_blank" rel="noopener noreferrer" className="underline">Delaware Division of Corporations</a>)</td></tr>
              <tr className="border-b border-slate-100"><td className="py-2 pr-4 font-medium">Rhode Island</td><td className="py-2 pr-4">$400 / year</td><td className="py-2">Minimum annual tax; plus a $52.50 online annual report ($50 + $2.50 enhanced access) (<a href="https://www.sos.ri.gov/divisions/business-services/business-basics/costs-and-fees" target="_blank" rel="noopener noreferrer" className="underline">Rhode Island Department of State</a>)</td></tr>
              <tr className="border-b border-slate-100"><td className="py-2 pr-4 font-medium">Kentucky</td><td className="py-2 pr-4">From $175 / year</td><td className="py-2">Minimum Limited Liability Entity Tax (LLET); amount can rise with receipts/profits, plus a $15 annual report (<a href="https://revenue.ky.gov/Business/Corporation-Income-and-Limited-Liability-Entity-Tax/Pages/default.aspx" target="_blank" rel="noopener noreferrer" className="underline">Kentucky Department of Revenue</a>)</td></tr>
              <tr className="border-b border-slate-100"><td className="py-2 pr-4 font-medium">Arkansas</td><td className="py-2 pr-4">$150 / year</td><td className="py-2">Franchise tax report, due 1 May</td></tr>
              <tr><td className="py-2 pr-4 font-medium">Tennessee</td><td className="py-2 pr-4">From $100 / year</td><td className="py-2">Minimum franchise tax; amount rises with net worth</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-slate-700 leading-relaxed">
          These six are the flat- or minimum-fee states in this site’s <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">verified 2027 fee dataset</Link> — see, for example, the <Link href="/llc-cost-by-state/kentucky" className="text-[#1769AA] hover:underline">Kentucky LLC cost page</Link> for the $175 LLET minimum in context. Texas is the notable exception: it charges franchise tax on revenue, not a flat amount, and most small LLCs owe $0 under the <a href="https://comptroller.texas.gov/taxes/franchise/" target="_blank" rel="noopener noreferrer" className="underline">Texas Comptroller’s $2.65 million no-tax-due threshold for 2026–2027</a>. New York LLCs pay a separate annual filing fee based on New York-source gross income instead of a franchise tax. Most other states charge no franchise tax at all — their recurring cost is an annual report fee, or nothing.
        </p>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold text-[#102A43]">Franchise tax vs income tax vs annual report</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
          <li><strong>Franchise tax:</strong> for the privilege of operating in the state; often owed even with $0 profit.</li>
          <li><strong>Income tax:</strong> on profit; in most states LLC profit is taxed on the owners’ personal returns, not at the LLC level.</li>
          <li><strong>Annual report fee:</strong> for filing the yearly report that keeps the LLC active; a paperwork fee, not a tax on privilege.</li>
        </ul>
        <p className="mt-3 text-slate-700 leading-relaxed">
          When you compare states, add all three together. Delaware looks cheap at $110 to form, then costs $400 every year. California costs $800 a year before you earn a dollar ($400 in the first taxable year for first taxable years beginning in 2027–2029). That is why the 5-year totals on this site matter more than the formation fee.
        </p>
      </section>

      <figure className="mt-10 max-w-3xl">
        <Image
          src="/images/franchise-tax.svg"
          alt="Franchise tax explained — flat annual taxes by state from $100 to $800"
          width={1200}
          height={630}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-xl border border-slate-200"
        />
        <figcaption className="mt-2 text-sm text-slate-500">Only six states charge a flat or minimum franchise-style tax in our data.</figcaption>
      </figure>
      <section className="mt-12 max-w-3xl">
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
        <h2 className="text-lg font-semibold text-[#102A43]">Sources</h2>
        <ul className="mt-3 text-sm space-y-2 text-slate-700">
          <li><a href="https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/" target="_blank" rel="noopener noreferrer" className="underline">California Franchise Tax Board — Tax News (Dec 2026)</a> — $800 annual tax, reduced to $400 in the first taxable year beginning in 2027–2029 under SB 122 (checked 14 Dec 2026).</li>
          <li><a href="https://corp.delaware.gov/alt-entitytaxinstructions/" target="_blank" rel="noopener noreferrer" className="underline">Delaware Division of Corporations — LLC/LP/GP tax instructions</a> — $400 annual LLC tax due 1 June, no annual report (checked 14 Dec 2026).</li>
          <li><a href="https://www.sos.ri.gov/divisions/business-services/business-basics/costs-and-fees" target="_blank" rel="noopener noreferrer" className="underline">Rhode Island Department of State — Costs &amp; Fees</a> — $400 minimum annual tax and the annual report fee ($52.50 online in our verified dataset) (checked 14 Dec 2026).</li>
          <li><a href="https://revenue.ky.gov/Business/Corporation-Income-and-Limited-Liability-Entity-Tax/Pages/default.aspx" target="_blank" rel="noopener noreferrer" className="underline">Kentucky Department of Revenue — Corporation Income and Limited Liability Entity Tax</a> — $175 minimum LLET (checked 14 Dec 2026).</li>
          <li><a href="https://comptroller.texas.gov/taxes/franchise/" target="_blank" rel="noopener noreferrer" className="underline">Texas Comptroller — Franchise Tax</a> — $2,650,000 no-tax-due threshold for 2026–2027 (checked 14 Dec 2026).</li>
        </ul>
        <p className="mt-4 text-sm text-slate-700">
          See also: <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">2027 LLC fee dataset</Link> · <Link href="/about/sources-and-methodology" className="text-[#1769AA] hover:underline">sources and methodology</Link>.
        </p>
      </section>

      <section className="mt-12 max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-[#102A43]">Related guides &amp; tools</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li><Link href="/tools/llc-tax-estimator" className="text-[#1769AA] hover:underline">LLC Tax Estimator — your total federal bill</Link></li>
          <li><Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">Annual Report Requirements by State</Link></li>
          <li><Link href="/llc-cost-by-state/delaware" className="text-[#1769AA] hover:underline">Delaware LLC Cost — the $400 annual tax in detail</Link></li>
          <li><Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">LLC Cost Calculator — 5-year totals by state</Link></li>
        </ul>
      </section>

      <CountryGuideLinks />

      <p className="mt-10 max-w-3xl text-xs leading-relaxed text-slate-500">
        Educational information only. Not tax advice. Franchise tax rules and thresholds change; confirm current figures with the state tax authority before relying on them.
      </p>
    </div>
  );
}
