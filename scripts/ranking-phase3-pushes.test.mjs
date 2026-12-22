import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getStateBySlug } from "../src/data/stateFees.ts";
import { calculateFiveYearStateCost } from "../src/lib/stateCost.ts";

// Ranking Phase 3 pushes (15 Dec 2026, Moeez approved): Montana, Nevada,
// Wyoming state pages, hidden-costs guide, LLC cost by state hub.
// Fees interpolate from stateFees.ts only; no anonymous-LLC targeting.

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const statePage = read("src/app/llc-cost-by-state/[state]/page.tsx");
const hiddenPage = read("src/app/hidden-costs-of-forming-an-llc/page.tsx");
const hubPage = read("src/app/llc-cost-by-state/page.tsx");
const sitemap = read("src/app/sitemap.ts");

test("Montana push: formation-costs title, waiver-aware FAQs from data", () => {
  const mt = getStateBySlug("montana");
  assert.equal(mt.formationFee, 35);
  assert.equal(mt.annualFeeAfterWaiver, 20);
  assert.equal(mt.annualFeeWaiverThroughYear, 2027);
  assert.equal(calculateFiveYearStateCost(mt), 115);
  assert.match(statePage, /montana: `Montana LLC Formation Costs and Fees 2027/);
  assert.match(statePage, /What are the Montana LLC formation costs and fees\?/);
});

test("Nevada push: required-with-formation lines from data", () => {
  const nv = getStateBySlug("nevada");
  assert.equal(nv.formationFee, 75);
  assert.equal(nv.requiredWithFormation, 350);
  assert.equal(nv.annualFee, 350);
  assert.equal(calculateFiveYearStateCost(nv), 2175);
  assert.match(statePage, /nevada: `Nevada LLC Cost 2027/);
  assert.match(statePage, /What is the Nevada LLC formation cost\?/);
  // Las Vegas FAQ preserved (update-only).
  assert.match(statePage, /How much does an LLC cost in Las Vegas\?/);
});

test("Wyoming push: cost title/FAQs, no anonymous-LLC targeting", () => {
  const wy = getStateBySlug("wyoming");
  assert.equal(wy.formationFee, 100);
  assert.equal(wy.annualFee, 60);
  assert.equal(calculateFiveYearStateCost(wy), 400);
  assert.match(statePage, /wyoming: `Wyoming LLC Cost 2027/);
  assert.match(statePage, /What is the Wyoming LLC formation cost\?/);
  assert.ok(!/anonymous llc/i.test(statePage.split("wyoming: `Wyoming LLC Cost")[1].slice(0, 2000)));
});

test("hidden costs: 2027 title, computed direct answer, exact FAQs", () => {
  assert.match(hiddenPage, /Hidden Costs of Forming an LLC \(2027 Calculator & Breakdown\)/);
  assert.ok(!hiddenPage.includes("2026 Calculator"));
  assert.match(hiddenPage, /What are the hidden costs of forming an LLC\?/);
  assert.match(hiddenPage, /medianFiveYear/);
  for (const href of ["/llc-cost-calculator", "/llc-fees-2027-dataset", "/annual-report-requirements-by-state"]) {
    assert.ok(hiddenPage.includes(`href="${href}"`), `hidden page links ${href}`);
  }
});

test("hub: exact-phrase title, cost-of-llc-by-state FAQ, Phase 1-3 links", () => {
  assert.match(hubPage, /LLC Cost by State 2027 — Formation & Annual Fees/);
  assert.match(hubPage, /What is the cost of LLC by state in 2027\?/);
  for (const slug of ["ohio","florida","texas","california","illinois","georgia","delaware","montana","nevada","wyoming"]) {
    assert.ok(hubPage.includes(`"${slug}"`), `hub links ${slug}`);
  }
});

test("sitemap: Phase 3 pages join the 2026-12-15 lastmod set", () => {
  assert.match(
    sitemap,
    // 22 Dec 2026 audit batch superseded the Phase 1-3 state lastmod set:
    // every state page changed, so all carry the audit date.
    /const auditLastMod = new Date\("2026-12-22"\)/,
  );
  assert.match(sitemap, /\{ path: "\/llc-cost-by-state", updated: true, phase1: true,/);
  assert.match(sitemap, /\{ path: "\/hidden-costs-of-forming-an-llc", phase1: true,/);
});
