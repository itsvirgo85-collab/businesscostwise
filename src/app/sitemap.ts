import type { MetadataRoute } from "next";
import { STATE_FEES } from "@/data/stateFees";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.getllccostcalculator.com";

  // Use stable lastModified values for static pages (not Date.now()) so
  // sitemap tests and crawlers see meaningful, non-fake freshness signals.
  // Bump this date whenever a static page's content changes.
  // Last bumped 2026-11-27: SEO audit fixes (llms.txt, 4 descriptions
  // lengthened, NE/NJ + FL/HowMuch exact-phrase FAQs already live).
  const staticLastMod = new Date("2026-11-27");
  // Pages actually changed in the Week 2 dataset batch (14 Dec 2026) carry
  // their true change date; untouched pages keep the older date above.
  const updatedLastMod = new Date("2026-12-14");
  // Phase 1 + Phase 2 + Phase 3 ranking pushes (15 Dec 2026): only pages
  // changed in those batches carry this date.
  const phase1LastMod = new Date("2026-12-15");
  // Indexing/ranking fix batch 21 Dec 2026 (meta trims on 3 pages).
  const fixLastMod = new Date("2026-12-21");
  const fixPaths = new Set(["/llc-cost-calculator", "/llc-fees-2027-dataset", "/annual-report-requirements-by-state"]);
  // IndexLantern audit batch 22 Dec 2026: reciprocal country-guide links on
  // the six topical guides; all state pages gained the worked-example
  // ranking section (state lastmod below).
  const auditLastMod = new Date("2026-12-22");
  const auditPaths = new Set([
    "/guides/franchise-tax-explained",
    "/guides/how-to-dissolve-an-llc",
    "/guides/llc-for-real-estate",
    "/guides/move-llc-to-another-state",
    "/guides/what-is-an-operating-agreement",
    "/guides/non-resident-llc",
  ]);

  const staticPaths: {
    path: string;
    changeFrequency: MetadataRoute.Sitemap[0]["changeFrequency"];
    priority: number;
    updated?: boolean;
    phase1?: boolean;
  }[] = [
    { path: "", updated: true, changeFrequency: "weekly", priority: 1 },
    { path: "/what-is-an-llc", changeFrequency: "monthly", priority: 0.9 },
    { path: "/how-much-does-it-cost-to-start-an-llc", updated: true, phase1: true, changeFrequency: "weekly", priority: 0.95 },
    { path: "/llc-cost-calculator", updated: true, phase1: true, changeFrequency: "weekly", priority: 0.95 },
    { path: "/llc-cost-by-state", updated: true, phase1: true, changeFrequency: "weekly", priority: 0.9 },
    { path: "/llc-fees-2027-dataset", updated: true, changeFrequency: "monthly", priority: 0.85 },
    { path: "/tools", changeFrequency: "monthly", priority: 0.9 },
    { path: "/tools/foreign-qualification-cost-calculator", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/multi-state-llc-cost-comparator", updated: true, changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/registered-agent-cost-calculator", phase1: true, changeFrequency: "weekly", priority: 0.85 },
    { path: "/tools/non-resident-llc-cost-calculator", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/llc-vs-s-corp-tax-savings-calculator", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/llc-tax-estimator", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/best-state-to-form-an-llc", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools/anonymous-llc-state-finder", changeFrequency: "weekly", priority: 0.85 },
    { path: "/tools/llc-dissolution-cost-calculator", changeFrequency: "weekly", priority: 0.85 },
    { path: "/how-to-form-an-llc", changeFrequency: "monthly", priority: 0.85 },
    { path: "/how-long-does-it-take-to-start-an-llc", changeFrequency: "monthly", priority: 0.8 },
    { path: "/how-to-get-an-ein-for-free", changeFrequency: "monthly", priority: 0.8 },
    { path: "/business-structures", changeFrequency: "monthly", priority: 0.85 },
    { path: "/guides", changeFrequency: "monthly", priority: 0.85 },
    { path: "/business-structures/llc-vs-s-corp", changeFrequency: "monthly", priority: 0.8 },
    { path: "/business-structures/llc-vs-sole-proprietorship", changeFrequency: "monthly", priority: 0.8 },
    { path: "/business-structures/llc-vs-corporation", changeFrequency: "monthly", priority: 0.8 },
    {
      path: "/business-structures/single-member-vs-multi-member-llc",
      changeFrequency: "monthly",
      priority: 0.75,
    },
    { path: "/business-structures/llc-vs-dba", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/business-structures/llc-vs-partnership", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/franchise-tax-explained", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/what-is-an-operating-agreement", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/how-to-dissolve-an-llc", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/move-llc-to-another-state", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/non-resident-llc", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-ireland", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-new-zealand", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-netherlands", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-germany", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-uk", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-canada", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-australia", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-singapore", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-dubai", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-cost-from-india", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/us-llc-vs-uk-ltd-cost", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/guides/llc-for-real-estate", updated: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/asset-protection", changeFrequency: "monthly", priority: 0.7 },
    { path: "/cheapest-states-to-form-an-llc", updated: true, phase1: true, changeFrequency: "monthly", priority: 0.85 },
    { path: "/most-expensive-states-to-form-an-llc", updated: true, changeFrequency: "monthly", priority: 0.85 },
    { path: "/hidden-costs-of-forming-an-llc", phase1: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/annual-report-requirements-by-state", updated: true, phase1: true, changeFrequency: "monthly", priority: 0.8 },
    { path: "/about", updated: true, changeFrequency: "monthly", priority: 0.5 },
    { path: "/about/sources-and-methodology", updated: true, changeFrequency: "monthly", priority: 0.5 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
    { path: "/disclaimer", changeFrequency: "yearly", priority: 0.3 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  ];

  const staticPages: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${base}${p.path}`,
    lastModified: auditPaths.has(p.path) ? auditLastMod : fixPaths.has(p.path) ? fixLastMod : p.phase1 ? phase1LastMod : p.updated ? updatedLastMod : staticLastMod,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  const statePages: MetadataRoute.Sitemap = STATE_FEES.filter((s) => s.status === "verified").map(
    (s) => ({
      url: `${base}/llc-cost-by-state/${s.slug}`,
      // All state pages changed 22 Dec 2026 (worked-example ranking section).
      lastModified: auditLastMod,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })
  );

  return [...staticPages, ...statePages];
}
