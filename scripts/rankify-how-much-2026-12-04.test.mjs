import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STATE_FEES, getStateBySlug } from "../src/data/stateFees.ts";
import { calculateFiveYearStateCost } from "../src/lib/stateCost.ts";

// Rankify how-much optimization, 4 Dec 2026: the existing
// /how-much-does-it-cost-to-start-an-llc page (already strong: 21 FAQs,
// 5-year cheapest table, YearOneVsFiveYearCalculator) was strengthened in
// place for "how much does an llc cost" (Rankify: 2,236/mo, difficulty 0,
// CPC $11.95 — Rankify scale, NOT SEMrush KD). Source-level regression
// tests: exact keyword in title (<=60 chars) + H1 + first paragraph + an
// H2, fees derived from stateFees.ts (no hardcoded state fee literals in
// the changed sections), FAQ list in sync with FaqJsonLd, hub-and-spoke
// links. Pre-existing hardcoded literals in untouched sections (Series LLC
// $300, PLLC $200 in New York, Nevada $200 licence, tax FAQ figures,
// Alabama $100 privilege-tax threshold, section 2 "$800 minimum annual
// franchise tax", ongoing-admin FAQ "$500 a year") are deliberately left
// and therefore excluded from the banned-literal check by scoping it to
// the changed sections only.

const root = new URL("..", import.meta.url).pathname;

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

const page = read("src/app/how-much-does-it-cost-to-start-an-llc/page.tsx");

function h1(src) {
  const m = src.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(m, "no <h1> found");
  return m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function firstParagraph(src) {
  const m = src.match(/<p className="mt-4[^"]*"[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(m, "no first paragraph found");
  return m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function h2s(src) {
  return [...src.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) =>
    m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
  );
}

function metadataTitle(src) {
  const m = src.match(/title: \{ absolute: "([^"]+)" \}/);
  assert.ok(m, "no absolute metadata title found");
  return m[1];
}

function sectionBetween(src, startMarker, endMarker) {
  const start = src.indexOf(startMarker);
  assert.ok(start !== -1, `start marker not found: ${startMarker}`);
  const end = src.indexOf(endMarker, start + startMarker.length);
  assert.ok(end !== -1, `end marker not found after: ${startMarker}`);
  return src.slice(start, end);
}

function faqEntries(src) {
  const m = src.match(/const faqs = \[([\s\S]*?)\n  \];/);
  assert.ok(m, "faqs array not found");
  const parts = m[1].split(/{\s*question: /).slice(1);
  return parts.map((p) => {
    const q = p.match(/^"([^"]+)"/);
    assert.ok(q, "faq entry without question");
    return { question: q[1], body: p };
  });
}

test("how-much page: exact keyword in title (<=60 chars), H1, first paragraph, and an H2", () => {
  const title = metadataTitle(page);
  assert.ok(title.length <= 60, `title is ${title.length} chars: ${title}`);
  assert.match(title, /how much does an llc cost/i);
  assert.match(h1(page), /how much does an llc cost/i);
  assert.match(firstParagraph(page), /how much does an llc cost/i);
  assert.ok(
    h2s(page).some((h) => /how much does an llc cost/i.test(h)),
    `no H2 contains the keyword; H2s: ${h2s(page).join(" | ")}`,
  );
});

test("how-much page: title / OG / Twitter in sync, OG alt matches H1", () => {
  const title = metadataTitle(page);
  const og = page.match(/openGraph: \{[\s\S]*?title: "([^"]+)"/);
  assert.ok(og, "no openGraph title found");
  assert.equal(og[1], title, "openGraph title differs from metadata title");
  const tw = page.match(/twitter: \{[\s\S]*?title: "([^"]+)"/);
  assert.ok(tw, "no twitter title found");
  assert.equal(tw[1], title, "twitter title differs from metadata title");
  const alt = page.match(/alt: "([^"]+)"/);
  assert.ok(alt, "no OG image alt found");
  assert.equal(alt[1], h1(page), "OG image alt differs from H1");
});

test("how-much page derives fees from stateFees.ts / stateCost", () => {
  assert.match(page, /from "@\/data\/stateFees"/, "missing stateFees import");
  assert.match(page, /calculateFiveYearStateCost/, "missing stateCost import");
});

test("no hardcoded state-fee literals remain in the changed sections", () => {
  // Distinctive state-fee figures (formation fees, franchise taxes, 5-year
  // totals). The $50–$300 registered-agent market range, the $0 IRS EIN,
  // the ~$100 median, and the Alabama $100 privilege-tax threshold are not
  // state fees and are allowed. Scoped to changed sections only — see the
  // header comment for the pre-existing literals left untouched.
  const banned = [/\$35\b/, /\$500\b/, /\$800\b/, /\$110\b/, /\$400\b/, /\$2,110/, /\$4,130/, /\$3,000/];
  const spans = [
    ["metadata", sectionBetween(page, "export const metadata", "\n};")],
    ["first paragraph", sectionBetween(page, '<p className="mt-4 text-lg', "</p>")],
    ["Alabama paragraph", sectionBetween(page, "Alabama is included", "</p>")],
    ["quick-answer box", sectionBetween(page, "Quick answer (2027)", "</section>")],
    ["5-year section", sectionBetween(page, "How much does an LLC cost over 5 years?", "</section>")],
  ];
  const touchedQuestions = new Set([
    "How much does an LLC cost?",
    "How much does it cost to start an LLC in 2026?",
    "What is the cheapest state to form an LLC?",
    "Why is California expensive for LLCs?",
    "How much does an LLC cost in Texas?",
  ]);
  for (const e of faqEntries(page)) {
    if (touchedQuestions.has(e.question)) spans.push([`FAQ: ${e.question}`, e.body]);
  }
  assert.ok(spans.length >= 10, `expected >= 10 changed spans, got ${spans.length}`);
  for (const [name, span] of spans) {
    for (const re of banned) {
      assert.doesNotMatch(span, re, `${name}: hardcoded fee literal ${re}`);
    }
  }
});

test("computed fee facts the narratives rely on", () => {
  const verified = STATE_FEES.filter((s) => s.status === "verified");
  const withFormation = verified.filter((s) => s.formationFee != null);
  const minFormation = withFormation.reduce((a, b) =>
    (a.formationFee ?? Infinity) < (b.formationFee ?? Infinity) ? a : b,
  );
  const maxFormation = withFormation.reduce((a, b) =>
    (a.formationFee ?? 0) > (b.formationFee ?? 0) ? a : b,
  );
  assert.equal(minFormation.state, "Montana");
  assert.equal(minFormation.formationFee, 35);
  assert.equal(maxFormation.state, "Massachusetts");
  assert.equal(maxFormation.formationFee, 520);
  const cheapestThree = [...withFormation]
    .sort((a, b) => (a.formationFee ?? 999) - (b.formationFee ?? 999))
    .slice(0, 3);
  assert.deepEqual(
    cheapestThree.map((s) => [s.state, s.formationFee]),
    [
      ["Montana", 35],
      ["Kentucky", 40],
      ["Arkansas", 45],
    ],
  );
  const byFiveYear = [...verified]
    .map((s) => ({ fee: s, total: calculateFiveYearStateCost(s) }))
    .sort((a, b) => a.total - b.total);
  assert.equal(byFiveYear[0].fee.state, "Missouri");
  assert.equal(byFiveYear[0].total, 45);
  assert.equal(byFiveYear[byFiveYear.length - 1].fee.state, "California");
  assert.equal(byFiveYear[byFiveYear.length - 1].total, 3730);
  assert.equal(calculateFiveYearStateCost(getStateBySlug("delaware")), 2110);
  assert.equal(calculateFiveYearStateCost(getStateBySlug("wyoming")), 400);
  assert.equal(calculateFiveYearStateCost(getStateBySlug("new-mexico")), 50);
  assert.equal(getStateBySlug("alabama").formationFee, 200);
  assert.equal(getStateBySlug("texas").formationFee, 300);
  assert.equal(getStateBySlug("california").formationFee, 70);
  assert.equal(getStateBySlug("california").franchiseTax, 800);
});

test("FAQ list stays in sync with FaqJsonLd (same array renders both)", () => {
  assert.match(page, /<FaqJsonLd faqs=\{faqs\} \/>/, "FaqJsonLd not fed from the faqs array");
  const entries = faqEntries(page);
  // 22 + 3 Phase 1 long-tail FAQs added 15 Dec 2026.
  assert.equal(entries.length, 25, `expected 25 FAQs, found ${entries.length}`);
  assert.ok(
    entries.some((e) => e.question === "How much does an LLC cost?"),
    "exact-phrase FAQ question missing",
  );
});

test("hub-and-spoke internal links are present", () => {
  for (const href of [
    "/llc-cost-by-state",
    "/llc-cost-calculator",
    "/cheapest-states-to-form-an-llc",
    "/most-expensive-states-to-form-an-llc",
    "/how-to-form-an-llc",
    "/hidden-costs-of-forming-an-llc",
    "/annual-report-requirements-by-state",
    "/how-to-get-an-ein-for-free",
    "/how-long-does-it-take-to-start-an-llc",
    "/llc-cost-by-state/${s.slug}",
  ]) {
    assert.ok(page.includes(href), `missing link ${href}`);
  }
});

test("page is registered in the sitemap and navigation", () => {
  const sitemap = read("src/app/sitemap.ts");
  const nav = read("src/data/navigation.ts");
  assert.match(sitemap, /path: "\/how-much-does-it-cost-to-start-an-llc"/);
  assert.match(nav, /href: "\/how-much-does-it-cost-to-start-an-llc"/);
});
