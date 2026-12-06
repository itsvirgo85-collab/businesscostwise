import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STATE_FEES, getStateBySlug } from "../src/data/stateFees.ts";
import { calculateFiveYearStateCost } from "../src/lib/stateCost.ts";

// Rankify how-to-form rebuild, 6 Dec 2026: the existing
// /how-to-form-an-llc page (7 steps, 12 FAQs, HowToJsonLd + FaqJsonLd) was
// strengthened in place for "how to form an llc" (Rankify: 603/mo,
// difficulty 30, tracked, position 31 — Rankify scale, NOT SEMrush KD),
// with the higher-volume variant "how to start an llc" (Rankify fresh
// scan 6 Dec: 16,364/mo, difficulty 35) covered naturally in the intro
// and checklist heading. Source-level regression tests: interactive
// 7-step checklist with progress, per-state processing-time table (only
// rows verified from official state sources), "last reviewed Dec 2026"
// stamp, "cost first" box with dynamic totals, HowTo/FAQ schema in sync,
// no hardcoded state-fee literals in the changed sections.

const root = new URL("..", import.meta.url).pathname;

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

const page = read("src/app/how-to-form-an-llc/page.tsx");
const checklist = read("src/components/calculators/FormationChecklist.tsx");

function h1(src) {
  const m = src.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(m, "no <h1> found");
  return m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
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

test("how-to-form page: interactive 7-step checklist with progress", () => {
  assert.match(
    page,
    /import FormationChecklist from "@\/components\/calculators\/FormationChecklist"/,
    "checklist import missing",
  );
  assert.match(page, /<FormationChecklist steps=\{steps\} \/>/, "checklist not rendered with the steps array");
  assert.match(checklist, /^"use client";/m, "checklist is not a client component");
  assert.match(checklist, /useState<boolean\[\]>/, "checklist has no useState progress state");
  assert.match(checklist, /role="progressbar"/, "checklist has no progress bar");
  assert.match(checklist, /of \{steps\.length\} done/, "checklist shows no done count");
  assert.match(checklist, /type="checkbox"/, "checklist has no checkbox input");
  assert.match(checklist, /See step details/, "checklist has no step-detail anchor link");
  assert.match(checklist, /Reset checklist/, "checklist has no reset control");
  assert.match(checklist, /How to start an LLC: your 7-step checklist/, "checklist heading missing");
  // Step cards carry the anchors the checklist links to.
  assert.match(page, /id=\{`step-\$\{i \+ 1\}`\}/, "step cards have no anchor ids");
});

test("how-to-form page: processing-time table with only verified rows", () => {
  assert.match(page, /Processing time by state: online vs mail/, "processing-time heading missing");
  const table = sectionBetween(page, "Processing time by state: online vs mail", "</table>");
  const rows = [
    ["Delaware", "10 business days", "10 business days + mail time", "24 hours ($50) to 1 hour ($1,000)"],
    ["Wyoming", "Active immediately", "Up to 15 business days", "Not available for new formations"],
    ["Texas", "A few business days (no fixed time published)", "Around 30 business days", "2–3 business days (+$50)"],
    ["Florida", "1–5 business days", "2–3 weeks", "None"],
    ["California", "5 days or less (check current processing dates)", "10+ days", "24 hours ($350) / same day ($750)"],
    ["New York", "~7 business days", "~7 business days + transit", "24 hours ($25) to 2 hours ($150)"],
  ];
  for (const [state, online, mail, expedited] of rows) {
    assert.ok(table.includes(state), `missing row: ${state}`);
    assert.ok(table.includes(online), `${state}: missing online time "${online}"`);
    assert.ok(table.includes(mail), `${state}: missing mail time "${mail}"`);
    assert.ok(table.includes(expedited), `${state}: missing expedited "${expedited}"`);
    assert.ok(
      table.includes(`/llc-cost-by-state/${state.toLowerCase().replace(/ /g, "-")}`),
      `${state}: missing state-page link`,
    );
  }
  // Honesty footnote: Texas publishes no fixed routine time.
  assert.match(page, /Texas\n\s+publishes no fixed routine time/, "table footnote missing the Texas caveat");
});

test("how-to-form page: 'last reviewed Dec 2026' stamp present", () => {
  assert.match(page, /Last reviewed December 2026/, "review stamp missing");
});

test("how-to-form page: 'cost first' box with dynamic totals and calculator link", () => {
  const box = sectionBetween(page, "Cost first: know the total before you file", "</div>");
  assert.match(box, /cheapestFiveYear\.total/, "cost-first box missing dynamic cheapest 5-year total");
  assert.match(box, /priciestFiveYear\.total\.toLocaleString\(\)/, "cost-first box missing dynamic priciest 5-year total");
  assert.match(box, /minFormationFee/, "cost-first box missing dynamic formation range");
  assert.match(box, /href="\/llc-cost-calculator"/, "cost-first box missing calculator link");
});

test("how-to-form page: 'how to start an llc' variant covered naturally", () => {
  assert.match(page, /figuring out how to start an LLC/i, "variant phrase missing from the intro");
  assert.match(checklist, /How to start an LLC/i, "variant phrase missing from the checklist heading");
  // Tracked keyword still leads: title and H1 stay on "how to form an llc".
  const title = page.match(/title: \{ absolute: "([^"]+)" \}/);
  assert.ok(title, "no absolute metadata title found");
  assert.match(title[1], /how to form an llc/i, "title no longer targets the tracked keyword");
  assert.match(h1(page), /how to form an llc/i, "H1 no longer targets the tracked keyword");
});

test("how-to-form page: HowTo and FAQ schema stay in sync with on-page content", () => {
  assert.match(page, /<FaqJsonLd faqs=\{faqs\} \/>/, "FaqJsonLd not fed from the faqs array");
  assert.match(
    page,
    /<HowToJsonLd[\s\S]*?steps=\{steps\.map\(\(s\) => \(\{\s*name: s\.title, text: s\.detail \}\)\)\}/,
    "HowToJsonLd not built from the steps array",
  );
  const entries = faqEntries(page);
  assert.equal(entries.length, 12, `expected 12 FAQs, found ${entries.length}`);
  const stepTitles = [...page.matchAll(/title: "([^"]+)",\n\s+detail:/g)].map((m) => m[1]);
  assert.equal(stepTitles.length, 7, `expected 7 steps, found ${stepTitles.length}`);
  assert.ok(
    entries.some((e) => e.question === "How long does it take to form an LLC?"),
    "processing-time FAQ missing",
  );
  assert.match(
    entries.find((e) => e.question === "How long does it take to form an LLC?").body,
    /processing-time table above/,
    "processing-time FAQ does not point at the table",
  );
});

test("how-to-form page derives fees from stateFees.ts / stateCost", () => {
  assert.match(page, /from "@\/data\/stateFees"/, "missing stateFees import");
  assert.match(page, /calculateFiveYearStateCost/, "missing stateCost import");
});

test("no hardcoded state-fee literals in the changed sections", () => {
  // Formation fees, franchise taxes and 5-year totals must come from
  // stateFees.ts. The $50–$300 registered-agent market range and the $0
  // IRS EIN are not state fees and are allowed. The processing-time table
  // legitimately contains expedited-service fees ($50/$25/$350/$750/$150/
  // $1,000), so the banned list there covers state fees only — none of
  // which appear in the table.
  const costBox = sectionBetween(page, "Cost first: know the total before you file", "</div>");
  const table = sectionBetween(page, "Processing time by state: online vs mail", "</table>");
  const costBoxBanned = [/\$35\b/, /\$500\b/, /\$45\b/, /\$4,130/, /\$110\b/, /\$400\b/, /\$2,110/];
  for (const re of costBoxBanned) {
    assert.doesNotMatch(costBox, re, `cost-first box: hardcoded fee literal ${re}`);
  }
  const tableBanned = [/\$110\b/, /\$400\b/, /\$70\b/, /\$200\b/, /\$300\b/, /\$125\b/, /\$100\b/, /\$2,110/, /\$4,130/];
  for (const re of tableBanned) {
    assert.doesNotMatch(table, re, `processing-time table: hardcoded state-fee literal ${re}`);
  }
});

test("computed fee facts the cost-first box relies on", () => {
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
  assert.equal(maxFormation.formationFee, 500);
  const byFiveYear = [...verified]
    .map((s) => ({ fee: s, total: calculateFiveYearStateCost(s) }))
    .sort((a, b) => a.total - b.total);
  assert.equal(byFiveYear[0].fee.state, "Missouri");
  assert.equal(byFiveYear[0].total, 45);
  assert.equal(byFiveYear[byFiveYear.length - 1].fee.state, "California");
  assert.equal(byFiveYear[byFiveYear.length - 1].total, 4130);
  assert.equal(calculateFiveYearStateCost(getStateBySlug("delaware")), 2110);
  assert.equal(calculateFiveYearStateCost(getStateBySlug("new-mexico")), 50);
});

test("page is registered in the sitemap and navigation", () => {
  const sitemap = read("src/app/sitemap.ts");
  const nav = read("src/data/navigation.ts");
  assert.match(sitemap, /path: "\/how-to-form-an-llc"/);
  assert.match(nav, /href: "\/how-to-form-an-llc"/);
});
