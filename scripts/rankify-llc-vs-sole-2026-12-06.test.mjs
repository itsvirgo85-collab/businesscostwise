import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STATE_FEES, getStateBySlug } from "../src/data/stateFees.ts";
import { calculateFiveYearStateCost, calculateRecurringStateFees } from "../src/lib/stateCost.ts";

// Rankify llc-vs-sole rebuild, 6 Dec 2026: the existing
// /business-structures/llc-vs-sole-proprietorship page (290 lines, 8 FAQs,
// FAQ JSON-LD) was strengthened in place for "llc vs sole proprietorship"
// (Rankify: 2,928/mo, difficulty 0 — but the live SERP contradicts that:
// top 4 are Gusto, FreeNetLaw, NerdWallet, LLCBenchmark, so this keyword is
// treated as HARD, not 0, and no "easy" claim is made anywhere). New angles:
// a state-level cost table (figures from stateFees.ts only), a 4-question
// client-side decision tool, a cost-factual worked example in the liability
// section, and a "Reviewed Dec 2026" stamp. Source-level regression tests:
// dynamic state figures, decision tool present with 4 questions, worked
// example present and fees-only, stamp present, FAQ list in sync with
// FaqJsonLd, no hardcoded state-fee literals in the changed sections.
// The page previously contained one hardcoded range ("typically $35–$500"
// in the cost paragraph); it is now dynamic, so the banned-literal check
// covers the changed sections.

const root = new URL("..", import.meta.url).pathname;

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

const page = read("src/app/business-structures/llc-vs-sole-proprietorship/page.tsx");
const tool = read("src/components/calculators/LlcVsSoleDecisionTool.tsx");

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

test("llc-vs-sole page: state cost table present with dynamic figures", () => {
  assert.match(
    page,
    /What it costs by state: LLC vs \$0 sole proprietorship/,
    "state cost table heading missing",
  );
  assert.match(page, /from "@\/data\/stateFees"/, "missing stateFees import");
  assert.match(page, /calculateFiveYearStateCost/, "missing calculateFiveYearStateCost import");
  assert.match(page, /calculateRecurringStateFees/, "missing calculateRecurringStateFees import");
  assert.match(page, /tableStates\.map/, "state table does not iterate the computed state list");
  assert.match(page, /\/llc-cost-by-state\/\$\{s\.slug\}/, "table rows do not link to state pages");
  assert.match(page, /What it costs you in your state/, "missing calculator link from the table");
  assert.match(page, /\/llc-cost-by-state"/, "missing link to the full state table");
});

test("computed fee facts the state table relies on", () => {
  const verified = STATE_FEES.filter((s) => s.status === "verified" && s.formationFee != null);
  const byFormation = [...verified].sort((a, b) => (a.formationFee ?? 999) - (b.formationFee ?? 999));
  assert.equal(byFormation[0].state, "Montana");
  assert.equal(byFormation[0].formationFee, 35);
  assert.equal(byFormation[byFormation.length - 1].state, "Massachusetts");
  assert.equal(byFormation[byFormation.length - 1].formationFee, 500);
  const byFiveYear = [...verified].sort(
    (a, b) => calculateFiveYearStateCost(b) - calculateFiveYearStateCost(a),
  );
  assert.equal(byFiveYear[0].state, "California");
  assert.equal(calculateFiveYearStateCost(byFiveYear[0]), 4130);
  const cheapestFiveYear = [...verified].sort(
    (a, b) => calculateFiveYearStateCost(a) - calculateFiveYearStateCost(b),
  )[0];
  assert.equal(cheapestFiveYear.state, "Missouri");
  assert.equal(calculateFiveYearStateCost(cheapestFiveYear), 45);
  assert.equal(getStateBySlug("california").franchiseTax, 800);
  // California's 5-year recurring is $4,060, not $4,000: the $800/yr
  // franchise tax plus the $20 Statement of Information filings spread
  // over the period — so the average is $812/yr, and the page's "avg.
  // yearly recurring" column correctly shows the computed $812.
  assert.equal(calculateRecurringStateFees(getStateBySlug("california"), 5), 4060);
  assert.equal(
    Math.round(calculateRecurringStateFees(getStateBySlug("california"), 5) / 5),
    812,
    "California average yearly recurring should be $812 (franchise tax + reports)",
  );
  assert.equal(
    Math.round(calculateRecurringStateFees(getStateBySlug("arizona"), 5) / 5),
    0,
    "Arizona has no recurring state fee",
  );
});

test("decision tool present with 4 questions and real recommendation logic", () => {
  assert.match(page, /<LlcVsSoleDecisionTool minFormation=\{minFormation\} maxFormation=\{maxFormation\} \/>/, "decision tool not rendered with dynamic fee props");
  assert.match(page, /Which one fits you\? Answer 4 questions/, "decision tool section heading missing");
  assert.match(tool, /"use client"/, "decision tool must be a client component");
  for (const id of ["liability", "cost", "paperwork", "growth"]) {
    assert.match(tool, new RegExp(`id: "${id}"`), `decision tool question missing: ${id}`);
  }
  assert.match(tool, /useState<\(Side \| null\)\[\]>/, "decision tool does not track answers in state");
  assert.match(tool, /llcCount >= 3 \? "llc" : llcCount <= 1 \? "sole" : "tie"/, "recommendation logic missing");
  assert.match(tool, /An LLC looks like the better fit for you/, "LLC recommendation missing");
  assert.match(tool, /A sole proprietorship may be enough for now/, "sole proprietorship recommendation missing");
  assert.match(tool, /Either could work — liability is the deciding factor/, "tie recommendation missing");
  assert.match(tool, /This tool is educational, not legal or tax advice/, "decision tool disclaimer missing");
  // The fee range inside the tool must come from props, never hardcoded.
  assert.match(tool, /minFormation/, "tool does not use the minFormation prop");
  assert.match(tool, /maxFormation/, "tool does not use the maxFormation prop");
});

test("worked example present in the liability section and fees-only", () => {
  const example = sectionBetween(page, "Worked example", "</div>");
  assert.match(example, /what a \$12,000 claim can reach/i, "worked example heading missing");
  assert.match(example, /\$12,000/, "worked example has no concrete cost figure");
  assert.match(example, /illustration with made-up numbers/, "worked example disclaimer missing");
  assert.doesNotMatch(example, /you should (form|sue|file)/i, "worked example gives directive legal advice");
  assert.doesNotMatch(example, /lawsuit/i, "worked example uses lawsuit framing instead of the contract/debt example");
});

test("reviewed Dec 2026 stamp present", () => {
  assert.match(page, /Reviewed Dec 2026/, "reviewed Dec 2026 stamp missing");
});

test("no hardcoded state-fee literals remain in the changed sections", () => {
  // Distinctive state-fee figures. The $0 sole proprietorship fee, the
  // $12,000 worked-example illustration, and the "typically" wording are
  // not state fees and are allowed. Scoped to changed sections only.
  const banned = [/\$35\b/, /\$500\b/, /\$800\b/, /\$110\b/, /\$400\b/, /\$2,110/, /\$4,130/, /\$3,000/];
  const spans = [
    ["cost section", sectionBetween(page, "Formation cost and ongoing cost", "</section>")],
    ["liability example", sectionBetween(page, "Worked example", "</div>")],
    ["decision tool", tool],
  ];
  for (const [name, span] of spans) {
    for (const re of banned) {
      assert.doesNotMatch(span, re, `${name}: hardcoded fee literal ${re}`);
    }
  }
});

test("keyword is never claimed to be easy; no SEMrush KD claimed", () => {
  assert.doesNotMatch(page, /easy (keyword|ranking|to rank)/i, "page claims the keyword is easy");
  assert.doesNotMatch(tool, /easy (keyword|ranking|to rank)/i, "tool claims the keyword is easy");
  assert.doesNotMatch(page, /SEMrush/i, "page claims a SEMrush KD");
  assert.doesNotMatch(tool, /SEMrush/i, "tool claims a SEMrush KD");
});

test("FAQ list stays in sync with FaqJsonLd (same array renders both)", () => {
  assert.match(page, /<FaqJsonLd faqs=\{faqs\} \/>/, "FaqJsonLd not fed from the faqs array");
  const entries = faqEntries(page);
  assert.equal(entries.length, 8, `expected 8 FAQs, found ${entries.length}`);
});

test("page is registered in the sitemap and navigation", () => {
  const sitemap = read("src/app/sitemap.ts");
  const nav = read("src/data/navigation.ts");
  assert.match(sitemap, /path: "\/business-structures\/llc-vs-sole-proprietorship"/);
  assert.match(nav, /href: "\/business-structures\/llc-vs-sole-proprietorship"/);
});
