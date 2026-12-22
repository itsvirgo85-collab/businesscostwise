import Link from "next/link";

// Reciprocal links from the topical guides back to the country cost guides
// (22 Dec 2026 audit batch): every country guide already links to the
// topical guides, so readers arriving on a topical guide from outside the
// US get the matching country-priced page instead of a one-way link graph.
const COUNTRY_GUIDES = [
  { slug: "us-llc-cost-from-australia", label: "US LLC cost from Australia" },
  { slug: "us-llc-cost-from-canada", label: "US LLC cost from Canada" },
  { slug: "us-llc-cost-from-dubai", label: "US LLC cost from Dubai & UAE" },
  { slug: "us-llc-cost-from-germany", label: "US LLC cost from Germany" },
  { slug: "us-llc-cost-from-india", label: "US LLC cost from India" },
  { slug: "us-llc-cost-from-ireland", label: "US LLC cost from Ireland" },
  { slug: "us-llc-cost-from-netherlands", label: "US LLC cost from the Netherlands" },
  { slug: "us-llc-cost-from-new-zealand", label: "US LLC cost from New Zealand" },
  { slug: "us-llc-cost-from-singapore", label: "US LLC cost from Singapore" },
  { slug: "us-llc-cost-from-uk", label: "US LLC cost from the UK" },
  { slug: "us-llc-vs-uk-ltd-cost", label: "US LLC vs UK Ltd cost" },
];

export default function CountryGuideLinks() {
  return (
    <section className="mt-12 max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-6">
      <h2 className="text-lg font-semibold text-[#102A43]">
        Forming from outside the US? Cost guides by country
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        The same state filing fees priced in your home currency, with the
        formation and annual costs a non-resident founder actually pays.
      </p>
      <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {COUNTRY_GUIDES.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/guides/${guide.slug}`} className="text-[#1769AA] hover:underline">
              {guide.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
