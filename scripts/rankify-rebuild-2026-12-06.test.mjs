import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STATE_FEES, getStateBySlug } from "../src/data/stateFees.ts";
import { calculateFiveYearStateCost, calculateRecurringStateFees } from "../src/lib/stateCost.ts";

// Rankify rebuild Days 3–4, 6 Dec 2026: the top-2 money pages rebuilt in
// place plus the homepage retitle (cannibalisation fix, plan §2.6).
// #1 /llc-cost-calculator — target "llc cost calculator" (Rankify: 50/mo,
// difficulty 0, transactional, NOT tracked yet — Rankify scale, NOT SEMrush
// KD). #2 /how-much-does-it-cost-to-start-an-llc — target "how much does
// an llc cost" (Rankify: 2,236/mo, difficulty 0): the five gaps from the
// plan (dynamic literals, Dec 2026 stamp, mean, formation-service price
// table, worked examples). Homepage retitled toward brand + hub so the
// calculator page is the single canonical target for "llc cost calculator".
// Source-level regression tests. Service prices in the table were verified
// 6 Dec 2026 (Northwest $39 promo, Bizee $0/$199/$299, ZenBusiness
// $0/$199/$299 — see the page text). The $125-a-year agent comparison
// figure and the $50–$300 market range are NOT state fees and are allowed.
// Pre-existing hardcoded state-fee literals in untouched sections (the
// calculator page FAQs, the how-much tax FAQ figures $100,000 / $25,700 /
// 15.3% / 25–30%, the homepage FAQ "$35 to $500" range) are deliberately
// left and therefore excluded from the banned-literal checks by scoping
// them to the changed sections only.

const root = new URL("..", import.meta.url).pathname;

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

const calculator = read("src/app/llc-cost-calculator/page.tsx");
const howMuch = read("src/app/how-much-does-it-cost-to-start-an-llc/page.tsx");
const homepage = read("src/app/page.tsx");

function h1(src) {
  const m = src.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(m, "no <h1> found");
  return m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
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

function faqByQuestion(src, question) {
  const entry = faqEntries(src).find((e) => e.question === question);
  assert.ok(entry, `FAQ not found: ${question}`);
  return entry.body;
}

// --- #1 /llc-cost-calculator ---

test("calculator page: exact phrase in title (<=60 chars), H1, and intro", () => {
  const title = metadataTitle(calculator);
  assert.ok(title.length <= 60, `title is ${title.length} chars: ${title}`);
  assert.match(title, /llc cost calculator/i);
  assert.match(h1(calculator), /llc cost calculator/i);
  assert.match(calculator, /Use this LLC cost calculator: select a US state/);
});

test("calculator page: title / OG / Twitter in sync", () => {
  const title = metadataTitle(calculator);
  const og = calculator.match(/openGraph: \{[\s\S]*?title: "([^"]+)"/);
  assert.ok(og, "no openGraph title found");
  assert.equal(og[1], title, "openGraph title differs from metadata title");
  const tw = calculator.match(/twitter: \{[\s\S]*?title: "([^"]+)"/);
  assert.ok(tw, "no twitter title found");
  assert.equal(tw[1], title, "twitter title differs from metadata title");
});

test("calculator page: Dec 2026 stamp and 5-year strip are present and dynamic", () => {
  assert.match(calculator, /Fees checked 14 Dec 2026/);
  assert.match(calculator, /5-year range:/);
  assert.match(calculator, /cheapestFiveYear\[0\]\.fee\.state/);
  assert.match(calculator, /priciestFiveYear\[0\]\.fee\.state/);
  assert.match(calculator, /cheapestFiveYear\[0\]\.total\.toLocaleString\(\)/);
  assert.match(calculator, /priciestFiveYear\[0\]\.total\.toLocaleString\(\)/);
  // Computed strip values the page renders.
  const verified = STATE_FEES.filter((s) => s.status === "verified");
  const byFiveYear = [...verified]
    .map((s) => ({ fee: s, total: calculateFiveYearStateCost(s) }))
    .sort((a, b) => a.total - b.total);
  assert.equal(byFiveYear[0].fee.state, "Missouri");
  assert.equal(byFiveYear[0].total, 45);
  assert.equal(byFiveYear[byFiveYear.length - 1].fee.state, "California");
  assert.equal(byFiveYear[byFiveYear.length - 1].total, 3730);
  assert.equal(byFiveYear[byFiveYear.length - 2].fee.state, "Massachusetts");
  assert.equal(byFiveYear[byFiveYear.length - 2].total, 3120);
  assert.equal(byFiveYear[byFiveYear.length - 3].fee.state, "Rhode Island");
  assert.equal(byFiveYear[byFiveYear.length - 3].total, 2360);
});

test("calculator page: registered-agent comparison is dynamic (Delaware + Wyoming)", () => {
  assert.match(calculator, /Same state, with and without a registered agent/);
  assert.match(calculator, /yearOneTotal\("delaware"\)/);
  assert.match(calculator, /yearOneTotal\("wyoming"\)/);
  assert.match(calculator, /fiveYearTotal\("delaware"\)/);
  assert.match(calculator, /fiveYearTotal\("wyoming"\)/);
  assert.match(calculator, /agentFiveYear/);
  // Computed table values the page renders.
  const de = getStateBySlug("delaware");
  const wy = getStateBySlug("wyoming");
  assert.equal((de.formationFee ?? 0) + calculateRecurringStateFees(de, 1), 510);
  assert.equal(calculateFiveYearStateCost(de), 2110);
  assert.equal(calculateFiveYearStateCost(de) + 5 * 125, 2735);
  assert.equal((wy.formationFee ?? 0) + calculateRecurringStateFees(wy, 1), 160);
  assert.equal(calculateFiveYearStateCost(wy), 400);
  assert.equal(calculateFiveYearStateCost(wy) + 5 * 125, 1025);
});

test("calculator page: no hardcoded state-fee literals in the changed sections", () => {
  // The $125-a-year agent comparison figure and the $50–$300 market range
  // are NOT state fees and are allowed. Scoped to changed sections only —
  // the pre-existing FAQ literals ($400/$800/$500/$45/$50/$890/$70/$20/
  // $820/$4,130) are deliberately left untouched.
  const banned = [
    /\$45\b/, /\$70\b/, /\$800\b/, /\$110\b/, /\$400\b/, /\$2,110/, /\$4,130/,
    /\$3,000/, /\$2,350/, /\$510\b/, /\$635\b/, /\$2,735/, /\$160\b/, /\$225\b/, /\$1,025/,
  ];
  const spans = [
    ["metadata", sectionBetween(calculator, "export const metadata", "\n};")],
    ["intro", sectionBetween(calculator, "Use this LLC cost calculator", "</p>")],
    ["stamp+strip", sectionBetween(calculator, "Fees checked 14 Dec 2026", '<div className="mt-6 flex flex-wrap gap-3')],
    ["5-year section", sectionBetween(calculator, "LLC cost calculator: 5-year total by state", "</section>")],
    ["agent comparison", sectionBetween(calculator, "Same state, with and without a registered agent", "</section>")],
  ];
  for (const [name, span] of spans) {
    for (const re of banned) {
      assert.doesNotMatch(span, re, `${name}: hardcoded fee literal ${re}`);
    }
  }
});

// --- #2 /how-much-does-it-cost-to-start-an-llc ---

test("how-much page: Dec 2026 stamp and mean formation fee are present", () => {
  assert.match(howMuch, /Fees checked 14 Dec 2026/);
  assert.match(howMuch, /meanFormationFee/);
  assert.match(howMuch, /mean across all 50 states \+ DC is /);
  const verified = STATE_FEES.filter((s) => s.status === "verified" && s.formationFee != null);
  const fees = verified.map((s) => s.formationFee);
  const mean = Math.round(fees.reduce((a, b) => a + b, 0) / fees.length);
  assert.equal(mean, 122, `mean formation fee should be 122, got ${mean}`);
});

test("how-much page: leftover hardcoded literals are now dynamic", () => {
  const series = faqByQuestion(howMuch, "What is a Series LLC and how much does it cost?");
  assert.match(series, /texas\?\.formationFee/);
  assert.doesNotMatch(series, /\$300/, "Series LLC FAQ still hardcodes $300");
  const pllc = faqByQuestion(howMuch, "How much does a PLLC cost?");
  assert.match(pllc, /newYork\?\.formationFee/);
  assert.doesNotMatch(pllc, /\$200/, "PLLC FAQ still hardcodes $200");
  const licence = faqByQuestion(howMuch, "How much does a business license cost for an LLC?");
  assert.match(licence, /nevada\?\.annualFee/);
  assert.doesNotMatch(licence, /\$200/, "business-license FAQ still hardcodes $200");
  const admin = faqByQuestion(howMuch, "How much does ongoing LLC administration cost?");
  assert.match(admin, /massachusetts\?\.annualFee/);
  assert.doesNotMatch(admin, /to \$500 a year/, "ongoing-admin FAQ still hardcodes $500 a year");
  const section2 = sectionBetween(howMuch, "2. Recurring state costs", "</section>");
  assert.match(section2, /california\?\.franchiseTax/);
  assert.doesNotMatch(section2, /\$800/, "section 2 still hardcodes $800");
  const alabamaPara = sectionBetween(howMuch, "Alabama is included", "</p>");
  assert.doesNotMatch(alabamaPara, /\$100/, "Alabama paragraph still hardcodes the $100 threshold");
  assert.match(alabamaPara, /\/llc-cost-by-state\/alabama/);
  assert.equal(getStateBySlug("texas").formationFee, 300);
  assert.equal(getStateBySlug("new-york").formationFee, 200);
  assert.equal(getStateBySlug("nevada").annualFee, 350);
  assert.equal(getStateBySlug("massachusetts").annualFee, 520);
  assert.equal(getStateBySlug("california").franchiseTax, 800);
});

test("how-much page: formation-service price table has the verified Dec 2026 prices", () => {
  assert.match(howMuch, /Formation-service prices — what the \$0 plans really cost/);
  for (const name of ["Northwest Registered Agent", "Bizee", "ZenBusiness"]) {
    assert.ok(howMuch.includes(name), `service table missing ${name}`);
  }
  assert.match(howMuch, /\$39 \+ state fee \(promo; regular \$100\)/);
  assert.match(howMuch, /Basic \$0 \+ state fee/);
  assert.match(howMuch, /Standard \$199 \+ state fee/);
  assert.match(howMuch, /Premium \$299 \+ state fee/);
  assert.match(howMuch, /Starter \$0 \+ state fee/);
  assert.match(howMuch, /Pro \$199\/yr \+ state fee/);
  assert.match(howMuch, /Premium \$299\/yr \+ state fee/);
  assert.match(howMuch, /Free year 1, then \$125\/yr/);
  assert.match(howMuch, /Free year 1, then \$149\/yr/);
  assert.match(howMuch, /Not included; \$199\/yr \(\$99 first year\)/);
  assert.match(howMuch, /not affiliated with these services/);
  assert.match(howMuch, /Prices change; check the service&apos;s own/);
});

test("how-much page: worked examples are dynamic (Wyoming single-member, Delaware multi-state)", () => {
  assert.match(howMuch, /Worked examples: what two founders actually pay/);
  assert.match(howMuch, /wyoming\?\.formationFee/);
  assert.match(howMuch, /wyoming\?\.annualFee/);
  assert.match(howMuch, /yearOne\("wyoming"\)/);
  assert.match(howMuch, /fiveYear\("wyoming"\)/);
  assert.match(howMuch, /delaware\?\.formationFee/);
  assert.match(howMuch, /delaware\?\.franchiseTax/);
  assert.match(howMuch, /yearOne\("delaware"\)/);
  assert.match(howMuch, /fiveYear\("delaware"\)/);
  assert.match(howMuch, /\/tools\/foreign-qualification-cost-calculator/);
  const wy = getStateBySlug("wyoming");
  const de = getStateBySlug("delaware");
  assert.equal((wy.formationFee ?? 0) + calculateRecurringStateFees(wy, 1), 160);
  assert.equal(calculateFiveYearStateCost(wy), 400);
  assert.equal((de.formationFee ?? 0) + calculateRecurringStateFees(de, 1), 510);
  assert.equal(calculateFiveYearStateCost(de), 2110);
});

test("how-much page: tax FAQ figures deliberately left untouched, FAQ count 25 after Phase 1", () => {
  const tax = faqByQuestion(howMuch, "How are LLCs taxed and how much tax does an LLC pay?");
  assert.match(tax, /\$100,000/);
  assert.match(tax, /\$25,700/);
  assert.match(tax, /15\.3%/);
  assert.equal(faqEntries(howMuch).length, 25, "FAQ count changed");
});

// --- Homepage retitle (cannibalisation fix) ---

test("homepage: retitled toward brand + hub, no longer leads with 'llc cost calculator'", () => {
  const title = metadataTitle(homepage);
  assert.ok(title.length >= 50 && title.length <= 60, `title is ${title.length} chars: ${title}`);
  assert.doesNotMatch(title, /llc cost calculator/i);
  assert.doesNotMatch(h1(homepage), /llc cost calculator/i);
  assert.match(title, /Tools/);
  assert.match(title, /Guides/);
  assert.match(h1(homepage), /Tools/);
  const desc = homepage.match(/description:\n\s+"([^"]+)"/);
  assert.ok(desc, "no metadata description found");
  assert.doesNotMatch(desc[1], /llc cost calculator/i);
});

test("homepage: title / OG / Twitter in sync, canonical unchanged, Key points kept", () => {
  const title = metadataTitle(homepage);
  const og = homepage.match(/openGraph: \{[\s\S]*?title: "([^"]+)"/);
  assert.ok(og, "no openGraph title found");
  assert.equal(og[1], title, "openGraph title differs from metadata title");
  const tw = homepage.match(/twitter: \{[\s\S]*?title: "([^"]+)"/);
  assert.ok(tw, "no twitter title found");
  assert.equal(tw[1], title, "twitter title differs from metadata title");
  const alt = homepage.match(/alt: "([^"]+)"/);
  assert.ok(alt, "no OG image alt found");
  assert.equal(alt[1], title, "OG image alt differs from title");
  assert.match(homepage, /alternates: \{ canonical: "https:\/\/www\.getllccostcalculator\.com" \}/); // bare-apex canonical, matches sitemap loc (SF audit 20 Dec)
  assert.match(homepage, /\{\/\* Key points \*\/\}/);
  assert.match(homepage, />Key points<\/h2>/);
  assert.ok(homepage.includes('href="/llc-cost-calculator"'), "homepage must still link to the calculator");
});

// --- Registration (verify only, no new pages) ---

test("all three pages are registered in the sitemap and navigation", () => {
  const sitemap = read("src/app/sitemap.ts");
  const nav = read("src/data/navigation.ts");
  for (const path of ["/llc-cost-calculator", "/how-much-does-it-cost-to-start-an-llc", "/"]) {
    assert.ok(sitemap.includes(path), `sitemap missing ${path}`);
    assert.ok(nav.includes(path), `navigation missing ${path}`);
  }
});
