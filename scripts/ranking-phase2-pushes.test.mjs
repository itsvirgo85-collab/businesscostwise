import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getStateBySlug } from "../src/data/stateFees.ts";
import {
  calculateFirstYearStateCost,
  calculateFiveYearStateCost,
} from "../src/lib/stateCost.ts";

// Ranking Phase 2 pushes (15 Dec 2026, local prep — deploy on approval):
// annual fees by state, registered agent cost, Georgia, Delaware.
// Mirrors the Phase 1 pattern: exact-phrase title/H1, direct answer,
// exact-question FAQs, fees interpolated from stateFees.ts only.

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const statePage = read("src/app/llc-cost-by-state/[state]/page.tsx");
const annualPage = read("src/app/annual-report-requirements-by-state/page.tsx");
const agentPage = read("src/app/tools/registered-agent-cost-calculator/page.tsx");
const sitemap = read("src/app/sitemap.ts");

test("Georgia push: title/H1/FAQs interpolate fees from stateFees.ts", () => {
  const ga = getStateBySlug("georgia");
  assert.equal(ga.formationFee, 110);
  assert.equal(ga.annualFee, 60);
  assert.equal(calculateFirstYearStateCost(ga), 170);
  assert.equal(calculateFiveYearStateCost(ga), 410);
  assert.match(
    statePage,
    /georgia: `How Much Does an LLC Cost in Georgia 2027\? \$\$\{s\.formationFee\} to Form`/,
  );
  assert.match(statePage, /georgia: "How Much Does an LLC Cost in Georgia\? \(2027\)"/);
  assert.match(statePage, /How much does an LLC cost in Georgia\?/);
  assert.match(statePage, /What is the cost to start an LLC in Georgia\?/);
  assert.match(statePage, /What is the Georgia LLC formation cost\?/);
  const title = `How Much Does an LLC Cost in Georgia 2027? $${ga.formationFee} to Form`;
  assert.ok(title.length <= 60, `Georgia title ${title.length} chars`);
});

test("Delaware push: title/H1/FAQs interpolate formation fee and annual tax", () => {
  const de = getStateBySlug("delaware");
  assert.equal(de.formationFee, 110);
  assert.equal(de.franchiseTax, 400);
  assert.equal(de.annualFrequency, "none");
  assert.equal(calculateFirstYearStateCost(de), 510);
  assert.equal(calculateFiveYearStateCost(de), 2110);
  assert.match(
    statePage,
    /delaware: `Delaware LLC Cost 2027 — \$\$\{s\.formationFee\} to Form, \$\$\{s\.franchiseTax\} Annual Tax`/,
  );
  assert.match(statePage, /delaware: "Delaware LLC Cost \(2027\)"/);
  assert.match(statePage, /How much does a Delaware LLC cost\?/);
  assert.match(statePage, /What are the Delaware LLC annual fees\?/);
  assert.match(statePage, /What is the Delaware LLC formation cost\?/);
  const title = `Delaware LLC Cost 2027 — $${de.formationFee} to Form, $${de.franchiseTax} Annual Tax`;
  assert.ok(title.length <= 60, `Delaware title ${title.length} chars`);
});

test("direct-answer block covers exactly the Phase 1 + Phase 2 states", () => {
  assert.match(
    statePage,
    /\["ohio", "florida", "texas", "california", "illinois", "georgia", "delaware"\]\.includes\(s\.slug\)/,
  );
  // Delaware must not fall into the Ohio "no annual report" branch without
  // its annual tax: the franchise-tax branch is checked first.
  const branch = statePage.slice(statePage.indexOf("Direct answer"));
  assert.ok(
    branch.indexOf("s.franchiseTax != null") <
      branch.indexOf('s.annualFrequency === "none"'),
    "franchise-tax branch must precede the no-annual-report branch",
  );
});

test("annual fees push: title/H1/direct answer/FAQs, dynamic stats", () => {
  assert.match(
    annualPage,
    /title: \{ absolute: "LLC Annual Fees by State 2027 — Annual Report Fee Calculator" \}/,
  );
  assert.match(annualPage, /LLC Annual Fees by State \(2027\)/);
  assert.match(annualPage, /Direct answer:<\/strong> LLC annual fees by state/);
  assert.match(annualPage, /What are LLC annual fees by state in 2027\?/);
  assert.match(annualPage, /Which state has the highest LLC annual fee\?/);
  assert.match(annualPage, /What are the California LLC annual fees\?/);
  assert.match(annualPage, /What are the Florida LLC annual fees\?/);
  assert.match(annualPage, /What are the Illinois LLC annual fees\?/);
  // Stats are computed, not literals: median/highest/$0 count derive from data.
  assert.match(annualPage, /medianAnnualFee/);
  assert.match(annualPage, /priciestAnnual/);
  assert.match(annualPage, /noRecurring\.length/);
  for (const href of [
    "/llc-fees-2027-dataset",
    "/llc-cost-calculator",
    "/cheapest-states-to-form-an-llc",
    "/llc-cost-by-state/ohio",
    "/llc-cost-by-state/florida",
    "/llc-cost-by-state/texas",
    "/llc-cost-by-state/california",
    "/llc-cost-by-state/illinois",
    "/llc-cost-by-state/georgia",
    "/llc-cost-by-state/delaware",
  ]) {
    assert.ok(annualPage.includes(`href="${href}"`), `annual page links ${href}`);
  }
});

test("registered agent push: 2027 title/H1/direct answer/FAQs, no provider named", () => {
  assert.match(
    agentPage,
    /title: \{ absolute: "Registered Agent Cost Calculator 2027 — Yearly Prices" \}/,
  );
  assert.match(agentPage, /Registered Agent Cost Calculator 2027/);
  assert.match(agentPage, /Direct answer:<\/strong> a commercial registered agent costs/);
  assert.match(agentPage, /How much does it cost to have a registered agent\?/);
  assert.match(agentPage, /What is the registered agent cost in Delaware\?/);
  assert.match(agentPage, /no provider is recommended here/);
  // Delaware state tax in the FAQ interpolates from stateFees.ts.
  assert.match(agentPage, /\$\{delaware\?\.franchiseTax\}/);
  for (const href of [
    "/llc-cost-calculator",
    "/annual-report-requirements-by-state",
    "/llc-cost-by-state/delaware",
    "/llc-fees-2027-dataset",
  ]) {
    assert.ok(agentPage.includes(`href="${href}"`), `agent page links ${href}`);
  }
});

test("sitemap: only Phase 2 pages join the 2026-12-15 lastmod set", () => {
  assert.match(
    sitemap,
    // 22 Dec 2026 audit batch superseded the Phase 1-3 state lastmod set:
    // every state page changed, so all carry the audit date.
    /const auditLastMod = new Date\("2026-12-22"\)/,
  );
  assert.match(
    sitemap,
    /\{ path: "\/tools\/registered-agent-cost-calculator", phase1: true,/,
  );
  assert.match(
    sitemap,
    /\{ path: "\/annual-report-requirements-by-state", updated: true, phase1: true,/,
  );
  assert.match(sitemap, /phase1LastMod = new Date\("2026-12-15"\)/);
});
