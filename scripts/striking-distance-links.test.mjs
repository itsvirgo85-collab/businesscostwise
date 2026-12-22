import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Striking-distance internal-linking batch, 22 Dec 2026 (Moeez approved).
// Priority states: NH, MI, UT, AZ, WI, AK, IL, WY, DE.
const PRIORITY = [
  "new-hampshire",
  "michigan",
  "utah",
  "arizona",
  "wisconsin",
  "alaska",
  "illinois",
  "wyoming",
  "delaware",
];

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const homepage = read("../src/app/page.tsx");
const hub = read("../src/app/llc-cost-by-state/page.tsx");
const statePage = read("../src/app/llc-cost-by-state/[state]/page.tsx");
const nonResident = read("../src/app/tools/non-resident-llc-cost-calculator/page.tsx");

test("homepage Popular states links all nine priority states", () => {
  const popular = homepage.split("Popular states:")[1].split("More states to compare:")[0];
  for (const slug of PRIORITY) {
    // Illinois sits in the adjacent "More states" row by design.
    const scope = slug === "illinois" ? homepage : popular;
    assert.ok(
      scope.includes(`href="/llc-cost-by-state/${slug}"`),
      `homepage missing priority link ${slug}`,
    );
  }
});

test("hub Popular state cost guides row links all nine above the table", () => {
  const row = hub.split("Popular state cost guides")[1].split("<StateCostTable")[0];
  for (const slug of PRIORITY) {
    assert.ok(row.includes(`"${slug}"`), `hub guide row missing ${slug}`);
  }
});

test("state template cross-links priority siblings with dynamic fee anchors", () => {
  for (const slug of PRIORITY) {
    assert.ok(statePage.includes(`"${slug}"`), `priority list missing ${slug}`);
  }
  assert.match(statePage, /Compare other popular state LLC costs/);
  assert.match(statePage, /\{sibling\.state\} LLC cost — \$\{sibling\.formationFee\} formation/);
});

test("state template keeps renewal FAQ and official source link", () => {
  assert.match(statePage, /How much does it cost to renew an LLC in \$\{s\.state\}\?/);
  assert.match(statePage, /href=\{s\.sourceUrl\}/);
});

test("non-resident calculator links Wyoming and Delaware state pages", () => {
  assert.ok(nonResident.includes('href="/llc-cost-by-state/wyoming"'));
  assert.ok(nonResident.includes('href="/llc-cost-by-state/delaware"'));
});
