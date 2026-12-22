import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const statePage = read("src/app/llc-cost-by-state/[state]/page.tsx");

test("priority state cross-links are reciprocal (two siblings each side)", () => {
  assert.match(statePage, /\[-2, -1, 1, 2\]/);
});

test("state pages carry a worked-example ranking from verified data", () => {
  assert.match(statePage, /Worked example: \{s\.state\} LLC over five years/);
  assert.match(statePage, /rankedByFiveYear/);
  assert.match(statePage, /calculateFiveYearStateCost\(item\)/);
  assert.doesNotMatch(statePage, /national median is \$\d/);
});

test("topical guides link back to the country cost guides", () => {
  for (const slug of [
    "franchise-tax-explained",
    "how-to-dissolve-an-llc",
    "llc-for-real-estate",
    "move-llc-to-another-state",
    "what-is-an-operating-agreement",
    "non-resident-llc",
  ]) {
    assert.match(read(`src/app/guides/${slug}/page.tsx`), /<CountryGuideLinks \/>/, slug);
  }
  const component = read("src/components/CountryGuideLinks.tsx");
  for (const slug of ["us-llc-cost-from-uk", "us-llc-cost-from-india", "us-llc-vs-uk-ltd-cost"]) {
    assert.match(component, new RegExp(slug));
  }
});
