import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STATE_FEES } from "../src/data/stateFees.ts";
import {
  calculateFirstYearStateCost,
  calculateFiveYearStateCost,
  formationFeeForMethod,
  mailFormationFeeDifference,
} from "../src/lib/stateCost.ts";
import { calculateLLCCost } from "../src/lib/calculations.ts";
import {
  decodeCalculatorShareState,
  encodeCalculatorShareState,
  MAX_AGENT_COST_PER_YEAR,
} from "../src/lib/calculatorShare.ts";

function state(name) {
  const match = STATE_FEES.find((item) => item.state === name);
  assert.ok(match, `Missing state record: ${name}`);
  return match;
}

function baseInputs(overrides = {}) {
  return {
    years: 5,
    includeRegisteredAgent: false,
    registeredAgentCost: 0,
    includeNameReservation: false,
    nameReservationCost: 0,
    expedited: false,
    expeditedCost: 0,
    ...overrides,
  };
}

test("mail vs online: differing states use the stored mail fee, mail-cheaper included", () => {
  const differing = STATE_FEES.filter((s) => mailFormationFeeDifference(s) != null);
  assert.equal(differing.length, 12);
  assert.deepEqual(
    differing.map((s) => s.abbreviation).sort(),
    ["AR", "ID", "IN", "KS", "MA", "MN", "MO", "NE", "NH", "SD", "WA", "WI"],
  );

  // Minnesota is cheaper by mail ($135 vs $155 online).
  const mn = state("Minnesota");
  assert.equal(formationFeeForMethod(mn, "online"), 155);
  assert.equal(formationFeeForMethod(mn, "mail"), 135);
  assert.equal(calculateFiveYearStateCost(mn, "mail"), calculateFiveYearStateCost(mn, "online") - 20);
  assert.equal(calculateFirstYearStateCost(mn, "mail"), calculateFirstYearStateCost(mn, "online") - 20);

  // Wisconsin costs more by mail ($170 vs $130 online).
  const wi = state("Wisconsin");
  assert.equal(calculateFiveYearStateCost(wi, "mail"), calculateFiveYearStateCost(wi, "online") + 40);

  const mnMail = calculateLLCCost(baseInputs({ state: mn, filingMethod: "mail" }));
  assert.equal(mnMail.formationFee, 135);
  assert.equal(mnMail.filingMethod, "mail");
  assert.match(mnMail.notes.join(" "), /\$20 less/);
});

test("mail vs online: no stored mail fee means same fee, never invented", () => {
  const fl = state("Florida");
  assert.equal(fl.formationFeeMail, undefined);
  assert.equal(mailFormationFeeDifference(fl), null);
  assert.equal(formationFeeForMethod(fl, "mail"), formationFeeForMethod(fl, "online"));
  assert.equal(calculateFiveYearStateCost(fl, "mail"), calculateFiveYearStateCost(fl, "online"));
  const result = calculateLLCCost(baseInputs({ state: fl, filingMethod: "mail" }));
  assert.match(result.notes.join(" "), /no different mail formation fee is published/);
});

test("required-with-formation is its own labelled line and sums into totals", () => {
  const nv = calculateLLCCost(baseInputs({ state: state("Nevada") }));
  assert.equal(nv.formationFee, 75);
  assert.equal(nv.requiredWithFormation, 350);
  assert.match(nv.requiredWithFormationLabel, /initial list/i);
  assert.equal(nv.firstYearStateFees, 75 + 350 + 350);
  assert.equal(nv.fiveYearStateFees, 2175);

  const ny = calculateLLCCost(baseInputs({ state: state("New York") }));
  assert.equal(ny.requiredWithFormation, 50);
  assert.match(ny.requiredWithFormationLabel, /Certificate of Publication/);
  // Conditional IT-204-LL stays excluded from exact totals.
  assert.equal(ny.fiveYearStateFees, 268);

  const al = calculateLLCCost(baseInputs({ state: state("Alabama") }));
  assert.equal(al.requiredWithFormation, 25);
  assert.match(al.requiredWithFormationLabel, /Name Reservation/);

  const wv = calculateLLCCost(baseInputs({ state: state("West Virginia") }));
  assert.equal(wv.requiredWithFormation, 30);
  assert.match(wv.notes.join(" "), /CONFLICT/);
});

test("agent input: state fees and with-agent totals separate, validated and capped", () => {
  const ca = calculateLLCCost(
    baseInputs({
      state: state("California"),
      includeRegisteredAgent: true,
      registeredAgentCost: 125,
    }),
  );
  assert.equal(ca.firstYearStateFees, 490);
  assert.equal(ca.fiveYearStateFees, 3730);
  assert.equal(ca.firstYearWithAgent, 490 + 125);
  assert.equal(ca.fiveYearWithAgent, 3730 + 625);
  assert.equal(ca.registeredAgent, 625);
  assert.match(ca.notes.join(" "), /your own entered estimate, not a state fee/);

  const noAgent = calculateLLCCost(baseInputs({ state: state("California") }));
  assert.equal(noAgent.registeredAgentAnnualCost, 0);
  assert.equal(noAgent.firstYearWithAgent, noAgent.firstYearStateFees);
  assert.equal(noAgent.fiveYearWithAgent, noAgent.fiveYearStateFees);

  const invalid = calculateLLCCost(
    baseInputs({
      state: state("California"),
      includeRegisteredAgent: true,
      registeredAgentCost: -500,
    }),
  );
  assert.equal(invalid.registeredAgentAnnualCost, 0);
  assert.ok(Number.isFinite(invalid.total) && invalid.total >= 0);

  const capped = calculateLLCCost(
    baseInputs({
      state: state("California"),
      includeRegisteredAgent: true,
      registeredAgentCost: 999999,
    }),
  );
  assert.equal(capped.registeredAgentAnnualCost, MAX_AGENT_COST_PER_YEAR);
});

test("shareable params round-trip and invalid params fall back to defaults", () => {
  const defaults = {
    stateSlug: "florida",
    years: 1,
    filingMethod: "online",
    includeRegisteredAgent: false,
    registeredAgentCost: 125,
    includeNameReservation: false,
    nameReservationCost: 25,
    expedited: false,
    expeditedCost: 50,
    includeDeferredInitialReport: false,
  };
  const validSlugs = new Set(STATE_FEES.map((s) => s.slug));

  const shared = {
    stateSlug: "minnesota",
    years: 5,
    filingMethod: "mail",
    includeRegisteredAgent: true,
    registeredAgentCost: 149,
    includeNameReservation: true,
    nameReservationCost: 30,
    expedited: true,
    expeditedCost: 75,
    includeDeferredInitialReport: false,
  };
  const encoded = encodeCalculatorShareState(shared);
  assert.match(encoded, /state=minnesota/);
  assert.match(encoded, /method=mail/);
  assert.match(encoded, /agent=149/);
  assert.deepEqual(decodeCalculatorShareState(encoded, validSlugs, defaults), shared);
  assert.deepEqual(decodeCalculatorShareState(`?${encoded}`, validSlugs, defaults), shared);

  const invalid = decodeCalculatorShareState(
    "?state=atlantis&years=7&method=pigeon&agent=-50&name=abc&expedited=999999",
    validSlugs,
    defaults,
  );
  assert.equal(invalid.stateSlug, "florida");
  assert.equal(invalid.years, 1);
  assert.equal(invalid.filingMethod, "online");
  assert.equal(invalid.registeredAgentCost, 0);
  assert.equal(invalid.includeNameReservation, false);
  assert.equal(invalid.expeditedCost, 10000);

  const empty = decodeCalculatorShareState("", validSlugs, defaults);
  assert.deepEqual(empty, defaults);
});

test("default online totals still match the dataset CSV for all 51", () => {
  const csv = readFileSync(
    new URL("../public/data/llc-fees-2027-dataset.csv", import.meta.url),
    "utf8",
  );
  // abbr is the second column and totals are plain numbers; use the
  // quote-aware parse from the dataset test pattern via a simple split on
  // the known header positions is unsafe, so match rows by abbreviation
  // with a minimal CSV parser.
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < csv.length; i += 1) {
    const c = csv[i];
    if (quoted) {
      if (c === '"' && csv[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r") field += c;
  }
  const [header, ...data] = rows.filter((r) => r.length > 1);
  assert.equal(data.length, 51);
  const col = (name) => header.indexOf(name);
  const byAbbr = new Map(STATE_FEES.map((s) => [s.abbreviation, s]));
  for (const r of data) {
    const s = byAbbr.get(r[col("abbr")]);
    assert.ok(s, `missing ${r[col("abbr")]}`);
    assert.equal(calculateFirstYearStateCost(s), Number(r[col("first_year_total_min")]), s.abbreviation);
    assert.equal(calculateFiveYearStateCost(s), Number(r[col("five_year_total_min")]), s.abbreviation);
    // Explicit online must equal the default.
    assert.equal(calculateFiveYearStateCost(s, "online"), calculateFiveYearStateCost(s), s.abbreviation);
  }
});

test("calculator page and component expose toggle, copy link and counts sections", () => {
  const page = readFileSync(
    new URL("../src/app/llc-cost-calculator/page.tsx", import.meta.url),
    "utf8",
  );
  assert.match(page, /LLC Cost Calculator by State 2027: Online vs Mail/);
  assert.match(page, /What the calculator counts/);
  assert.match(page, /What the calculator excludes/);
  assert.match(page, /Mail vs online formation fees/);
  assert.match(page, /Required-with-formation charges/);
  assert.match(page, /mailFeeStates\.length/);
  assert.match(page, /\/llc-fees-2027-dataset/);

  const component = readFileSync(
    new URL("../src/components/calculators/LLCCostCalculator.tsx", import.meta.url),
    "utf8",
  );
  assert.match(component, /Formation filing method/);
  assert.match(component, /By mail/);
  assert.match(component, /Copy link to this result/);
  assert.match(component, /Verification flag/);
  assert.match(component, /State fees only/);
  assert.doesNotMatch(component, /Moeez/);
});
