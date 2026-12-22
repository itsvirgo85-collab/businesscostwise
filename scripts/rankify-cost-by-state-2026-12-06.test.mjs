import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STATE_FEES, getStateBySlug } from "../src/data/stateFees.ts";
import { calculateFiveYearStateCost } from "../src/lib/stateCost.ts";

// Rankify cost-by-state rebuild, 6 Dec 2026: the existing
// /llc-cost-by-state page (dynamic table from STATE_FEES, 6 FAQs, FAQ
// JSON-LD) was rebuilt in place for "llc cost by state" (Rankify: 135/mo,
// difficulty 13, informational, tracked, position 31 — Rankify scale, NOT
// SEMrush KD). Source-level regression tests: methodology box, real
// client-side sort/filter table, "figures other guides get wrong" section
// with dynamic correct figures, dynamic quick-answer stats (median /
// cheapest / most expensive), FAQ list in sync with FaqJsonLd, Delaware
// $400 correction still called out. The wrong figures ($300 Delaware,
// $208 Alabama, $10 Colorado, $200 New York) are NAMED as errors in the
// corrections section by design — they are the mistakes being corrected,
// not our figures — so the banned-literal check is scoped to the
// methodology box and the quick-answer stats only, and the corrections
// section instead asserts the correct figures appear as dynamic
// interpolations, never as literals. The Delaware correction box's
// pre-existing "up from $300" is likewise the old figure being corrected.

const root = new URL("..", import.meta.url).pathname;

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

const page = read("src/app/llc-cost-by-state/page.tsx");
const table = read("src/app/llc-cost-by-state/StateCostTable.tsx");

function h1(src) {
  const m = src.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(m, "no <h1> found");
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

test("cost-by-state page: exact keyword in title (<=60 chars) and H1", () => {
  const title = metadataTitle(page);
  assert.ok(title.length <= 60, `title is ${title.length} chars: ${title}`);
  assert.match(title, /llc cost by state/i);
  assert.match(h1(page), /llc cost by state/i);
});

test("cost-by-state page: title / OG / Twitter in sync", () => {
  const title = metadataTitle(page);
  const og = page.match(/openGraph: \{[\s\S]*?title: "([^"]+)"/);
  assert.ok(og, "no openGraph title found");
  assert.equal(og[1], title, "openGraph title differs from metadata title");
  const tw = page.match(/twitter: \{[\s\S]*?title: "([^"]+)"/);
  assert.ok(tw, "no twitter title found");
  assert.equal(tw[1], title, "twitter title differs from metadata title");
});

test("methodology box leads with the method and a dynamic verification range", () => {
  const box = sectionBetween(page, "How we verify every figure", "</div>");
  assert.match(box, /official state source linked in its table row/);
  assert.match(box, /not from\s*\n?\s*another guide/);
  assert.match(box, /formatVerifiedDate\(earliestVerified\)/);
  assert.match(box, /formatVerifiedDate\(latestVerified\)/);
  assert.match(box, /sources-and-methodology/);
  assert.match(page, /const verifiedDates = /);
  assert.match(page, /function formatVerifiedDate/);
});

test("quick-answer stats are dynamic: median / cheapest / most expensive", () => {
  const stats = sectionBetween(page, "Median formation fee", "Compare verified formation");
  assert.match(stats, /\$\{medianFormationFee\}/);
  assert.match(stats, /\$\{minFormationFee\}/);
  assert.match(stats, /\$\{maxFormationFee\}/);
  assert.match(stats, /minFormation\.slug/);
  assert.match(stats, /maxFormation\.slug/);
  assert.match(page, /const medianFormationFee =/);
});

test("table is a real client-side sort/filter component, not a fake control", () => {
  assert.match(table, /^"use client";/m, "table is not a client component");
  assert.match(table, /useState<SortKey>\("name"\)/);
  assert.match(table, /Cheapest formation fee first/);
  assert.match(table, /Most expensive formation fee first/);
  assert.match(table, /Lowest recurring fee first/);
  assert.match(table, /type="search"/);
  assert.match(table, /Type a state name/);
  assert.match(table, /Showing \{visible\.length\} of \{rows\.length\} states/);
  assert.match(table, /yearlyRecurring/);
  assert.match(table, /formationFee \?\? Number\.POSITIVE_INFINITY/);
  assert.match(page, /<StateCostTable rows=\{tableRows\} \/>/);
  assert.match(page, /fiveYearTotal: calculateFiveYearStateCost\(s\)/);
  assert.match(page, /yearlyRecurring: getRenewalSummary\(s\)\.yearlyAverage/);
});

test('"figures other guides get wrong" names the errors and fixes them dynamically', () => {
  assert.ok(
    h2s(page).includes("Figures other guides get wrong"),
    `missing corrections H2; H2s: ${h2s(page).join(" | ")}`,
  );
  const section = sectionBetween(page, "Figures other guides get wrong", "</section>");
  // The wrong figures, named as errors.
  assert.match(section, /\$300/);
  assert.match(section, /\$208/);
  assert.match(section, /\$10 a year/);
  assert.match(section, /New York at \$200/);
  // The correct figures, as dynamic interpolations — never literals.
  assert.match(section, /\$\{delaware\.franchiseTax\}/);
  assert.match(section, /\$\{alabamaFormationFee\}/);
  assert.match(section, /\$\{coloradoAnnualFee\}/);
  assert.match(section, /\$\{maxFormationFee\}/);
  assert.match(section, /\$\s*\{priciestFiveYear\.total\.toLocaleString\(\)\}/);
  assert.doesNotMatch(section, /\$400\b/, "Delaware correct figure hardcoded");
  assert.doesNotMatch(section, /\$500\b/, "Massachusetts correct figure hardcoded");
  assert.doesNotMatch(section, /\$25\b/, "Colorado correct figure hardcoded");
  assert.doesNotMatch(section, /\$4,130/, "California 5-year figure hardcoded");
  // Primary sources named for each correction.
  assert.match(section, /\{delaware\.sourceName\}/);
  assert.match(section, /\{alabama\.sourceName\}/);
  assert.match(section, /\{colorado\.sourceName\}/);
  assert.match(section, /House Bill 400/);
});

test("no hardcoded state-fee literals in the changed methodology/stats spans", () => {
  const banned = [/\$35\b/, /\$500\b/, /\$800\b/, /\$110\b/, /\$400\b/, /\$2,110/, /\$4,130/, /\$3,000/];
  const spans = [
    ["methodology box", sectionBetween(page, "How we verify every figure", "</div>")],
    ["quick-answer stats", sectionBetween(page, "Median formation fee", "Compare verified formation")],
  ];
  for (const [name, span] of spans) {
    for (const re of banned) {
      assert.doesNotMatch(span, re, `${name}: hardcoded fee literal ${re}`);
    }
  }
});

test("Delaware $400 correction is still called out at the top", () => {
  assert.match(page, /Delaware correction:/);
  assert.match(page, /delaware\.franchiseTax/);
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
  const fees = withFormation.map((s) => s.formationFee ?? 0).sort((a, b) => a - b);
  const median =
    fees.length % 2 === 1
      ? fees[(fees.length - 1) / 2]
      : (fees[fees.length / 2 - 1] + fees[fees.length / 2]) / 2;
  assert.equal(median, 100);
  const byFiveYear = [...verified]
    .map((s) => ({ fee: s, total: calculateFiveYearStateCost(s) }))
    .sort((a, b) => a.total - b.total);
  assert.equal(byFiveYear[0].fee.state, "Missouri");
  assert.equal(byFiveYear[0].total, 45);
  assert.equal(byFiveYear[byFiveYear.length - 1].fee.state, "California");
  assert.equal(byFiveYear[byFiveYear.length - 1].total, 3730);
  assert.equal(calculateFiveYearStateCost(getStateBySlug("delaware")), 2110);
  assert.equal(getStateBySlug("delaware").franchiseTax, 400);
  assert.equal(getStateBySlug("alabama").formationFee, 200);
  assert.equal(getStateBySlug("colorado").annualFee, 25);
  assert.equal(getStateBySlug("wyoming").formationFee, 100);
});

test("FAQ list stays in sync with FaqJsonLd (same array renders both)", () => {
  assert.match(page, /<FaqJsonLd faqs=\{faqs\} \/>/, "FaqJsonLd not fed from the faqs array");
  const entries = faqEntries(page);
  assert.equal(entries.length, 8, `expected 8 FAQs, found ${entries.length}`);
});

test("page derives fees from stateFees.ts / stateCost", () => {
  assert.match(page, /from "@\/data\/stateFees"/, "missing stateFees import");
  assert.match(page, /calculateFiveYearStateCost/, "missing stateCost import");
  assert.match(page, /getRenewalSummary/, "missing renewal summary import");
});

test("page is registered in the sitemap and navigation", () => {
  const sitemap = read("src/app/sitemap.ts");
  const nav = read("src/data/navigation.ts");
  assert.match(sitemap, /path: "\/llc-cost-by-state"/);
  assert.match(nav, /href: "\/llc-cost-by-state"/);
});
