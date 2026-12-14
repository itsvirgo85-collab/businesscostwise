import test from "node:test";
import assert from "node:assert/strict";
import { STATE_FEES, getVerifiedStates } from "../src/data/stateFees.ts";
import { calculateDeferredInitialReportFee, calculateOptionalCosts, calculateFiveYearStateCost, calculateRecurringStateFees } from "../src/lib/stateCost.ts";

function state(name) {
  const match = STATE_FEES.find((item) => item.state === name);
  assert.ok(match, `Missing state record: ${name}`);
  return match;
}

test("Pennsylvania annual report is counted once per year", () => {
  const pa = state("Pennsylvania");
  assert.equal(calculateRecurringStateFees(pa, 1), 7);
  assert.equal(calculateRecurringStateFees(pa, 3), 21);
  assert.equal(calculateRecurringStateFees(pa, 5), 35);
  assert.equal(calculateFiveYearStateCost(pa), 160);
});

test("Delaware annual LLC tax is counted in every projected year", () => {
  const de = state("Delaware");
  assert.equal(de.annualFrequency, "none");
  assert.equal(de.annualFee, null);
  assert.equal(de.franchiseTax, 400);
  assert.equal(calculateRecurringStateFees(de, 1), 400);
  assert.equal(calculateRecurringStateFees(de, 3), 1200);
  assert.equal(calculateRecurringStateFees(de, 5), 2000);
  assert.equal(calculateFiveYearStateCost(de), 2110);
});

test("California SB 122 first-year tax is $400 for 2027 formations, then $800", () => {
  const ca = state("California");
  assert.equal(ca.franchiseTaxFirstYear, 400);
  // 2027 planning: $20 initial statement + $400 first-year tax in year 1.
  assert.equal(calculateRecurringStateFees(ca, 1), 420);
  assert.equal(calculateRecurringStateFees(ca, 3), 2040);
  assert.equal(calculateRecurringStateFees(ca, 5), 3660);
  assert.equal(calculateFiveYearStateCost(ca), 3730);
});

test("Arkansas franchise tax is counted once, not duplicated", () => {
  const ar = state("Arkansas");
  assert.equal(ar.annualFee, 0);
  assert.equal(ar.annualFrequency, "annual");
  assert.equal(ar.franchiseTax, 150);
  assert.equal(calculateRecurringStateFees(ar, 1), 150);
  assert.equal(calculateRecurringStateFees(ar, 5), 750);
  assert.equal(calculateFiveYearStateCost(ar), 795);
});

test("Tennessee member fee and minimum franchise tax are separate components", () => {
  const tn = state("Tennessee");
  assert.equal(calculateRecurringStateFees(tn, 1), 400);
  assert.equal(calculateRecurringStateFees(tn, 5), 2000);
  assert.equal(calculateFiveYearStateCost(tn), 2300);
});

test("zero-dollar annual reports remain filing obligations without inflating cost", () => {
  for (const name of ["Idaho", "Minnesota", "Mississippi", "Texas"]) {
    const item = state(name);
    assert.equal(item.annualFrequency, "annual", `${name} should show an annual filing obligation`);
    assert.equal(item.annualFee, 0);
    assert.equal(calculateRecurringStateFees(item, 5), 0);
  }
});

test("Alabama Business Privilege Tax is disclosed as variable, not a flat $0", () => {
  const al = state("Alabama");
  assert.equal(al.status, "verified");
  assert.equal(al.annualFee, null);
  assert.equal(al.franchiseTax, null);
  assert.match(al.notes, /Business Privilege Tax/);
});

test("Indiana and Kansas use their current 2026 filing fees and frequencies", () => {
  const inState = state("Indiana");
  assert.equal(inState.formationFee, 95);
  assert.equal(inState.formationFeeMail, 100);
  assert.equal(inState.annualFee, 31);
  assert.equal(inState.annualFrequency, "biennial");
  assert.match(inState.verificationNote, /CONFLICT/);
  assert.equal(calculateFiveYearStateCost(inState), 157);

  const ks = state("Kansas");
  assert.equal(ks.formationFee, 85);
  assert.equal(ks.annualFee, 90);
  assert.equal(ks.annualFrequency, "biennial");
  assert.equal(calculateFiveYearStateCost(ks), 265);
});

test("Louisiana 2026 formation fee and Hawaii online report fee are reflected", () => {
  const la = state("Louisiana");
  assert.equal(la.formationFee, 125);
  assert.equal(la.annualFee, 35);
  assert.equal(calculateFiveYearStateCost(la), 300);

  const hi = state("Hawaii");
  assert.equal(hi.formationFee, 50);
  assert.equal(hi.requiredWithFormation, 1);
  assert.equal(hi.annualFee, 12.5);
  assert.equal(calculateFiveYearStateCost(hi), 113.5);
});

test("Missouri, Nebraska and New Jersey use current online state filing fees", () => {
  const mo = state("Missouri");
  assert.equal(mo.formationFee, 45);
  assert.equal(mo.annualFrequency, "none");
  assert.equal(calculateFiveYearStateCost(mo), 45);

  const ne = state("Nebraska");
  assert.equal(ne.annualFee, 28);
  assert.equal(ne.annualFrequency, "biennial");
  assert.equal(calculateFiveYearStateCost(ne), 156);

  const nj = state("New Jersey");
  assert.equal(nj.formationFee, 100);
  assert.equal(nj.annualFee, 75);
  assert.equal(calculateFiveYearStateCost(nj), 475);
});

test("Montana annual report waiver applies through 2027 and standard fee resumes afterward", () => {
  const mt = state("Montana");
  assert.equal(mt.annualFee, 0);
  assert.equal(mt.annualFeeWaiverThroughYear, 2027);
  assert.equal(mt.annualFeeAfterWaiver, 20);
  const referenceYear = Math.max(new Date().getFullYear(), 2027);
  const expected = (years) => Array.from({ length: years }, (_, i) => referenceYear + i)
    .reduce((sum, year) => sum + (year <= 2027 ? 0 : 20), 0);
  assert.equal(calculateRecurringStateFees(mt, 1), expected(1));
  assert.equal(calculateRecurringStateFees(mt, 3), expected(3));
  assert.equal(calculateRecurringStateFees(mt, 5), expected(5));
});

test("Vermont, Washington and Wisconsin use current state fee schedules", () => {
  const vt = state("Vermont");
  assert.equal(vt.formationFee, 155);
  assert.equal(vt.annualFee, 45);
  assert.equal(calculateFiveYearStateCost(vt), 380);

  const wa = state("Washington");
  assert.equal(wa.formationFee, 200);
  assert.equal(wa.formationFeeMail, 180);
  assert.equal(wa.annualFee, 70);
  assert.equal(calculateFiveYearStateCost(wa), 550);

  const wi = state("Wisconsin");
  assert.equal(wi.formationFee, 130);
  assert.equal(wi.annualFee, 25);
  assert.equal(calculateFiveYearStateCost(wi), 255);
});

test("South Dakota and District of Columbia report charges are calculated on their correct cycles", () => {
  const sd = state("South Dakota");
  assert.equal(sd.formationFee, 150);
  assert.equal(sd.annualFee, 55);
  assert.equal(calculateFiveYearStateCost(sd), 425);

  const dc = state("Washington DC");
  assert.equal(dc.formationFee, 99);
  assert.equal(dc.annualFee, 300);
  assert.equal(dc.annualFrequency, "biennial");
  assert.equal(calculateFiveYearStateCost(dc), 699);
});

test("biennial reports due after year one are not charged in the first-year estimate", () => {
  const ak = state("Alaska");
  assert.equal(calculateRecurringStateFees(ak, 1), 0);
  assert.equal(calculateRecurringStateFees(ak, 3), 100);
  assert.equal(calculateRecurringStateFees(ak, 5), 200);
});

test("Rhode Island annual report is not charged in the formation year", () => {
  const ri = state("Rhode Island");
  assert.equal(ri.annualFeeFirstYearExempt, true);
  assert.equal(calculateRecurringStateFees(ri, 1), 400);
  assert.equal(ri.annualFee, 52.5);
  assert.equal(calculateRecurringStateFees(ri, 5), 2210);
  assert.equal(calculateFiveYearStateCost(ri), 2360);
});

test("state fee dataset has unique records and official source metadata", () => {
  assert.equal(STATE_FEES.length, 51, "Expected 50 states plus Washington DC");
  assert.equal(new Set(STATE_FEES.map((item) => item.slug)).size, STATE_FEES.length, "State slugs must be unique");
  assert.equal(new Set(STATE_FEES.map((item) => item.abbreviation)).size, STATE_FEES.length, "State abbreviations must be unique");
  assert.equal(getVerifiedStates().length, 51, "Expected 50 states plus DC to be verified");
  for (const item of STATE_FEES) {
    assert.ok(item.sourceName.trim(), `Missing source name for ${item.state}`);
    assert.match(item.sourceUrl, /^https:\/\//, `Source URL must use HTTPS for ${item.state}`);
    assert.ok(Number.isFinite(Date.parse(item.verifiedAt)), `Invalid verification date for ${item.state}`);
    for (const amount of [item.formationFee, item.annualFee, item.franchiseTax]) {
      assert.ok(amount === null || (Number.isFinite(amount) && amount >= 0), `Invalid fee amount for ${item.state}`);
    }
    for (const source of item.additionalSources ?? []) {
      assert.ok(source.name.trim(), `Missing additional source name for ${item.state}`);
      assert.match(source.url, /^https:\/\//, `Additional source URL must use HTTPS for ${item.state}`);
    }
    assert.ok(calculateFiveYearStateCost(item) >= (item.formationFee ?? 0), `Five-year cost below formation fee for ${item.state}`);
  }
});



test("optional calculator costs are added once or per year as appropriate", () => {
  const options = calculateOptionalCosts({
    years: 3,
    includeRegisteredAgent: true,
    registeredAgentCost: 125,
    includeNameReservation: true,
    nameReservationCost: 25,
    expedited: true,
    expeditedCost: 50,
  });
  assert.equal(options.registeredAgent, 375);
  assert.equal(options.nameReservation, 25);
  assert.equal(options.expedited, 50);

  const de = state("Delaware");
  const expectedTotal = de.formationFee + calculateRecurringStateFees(de, 3)
    + options.registeredAgent + options.nameReservation + options.expedited;
  assert.equal(expectedTotal, 1760);
});

test("disabled optional costs are zero and invalid entered amounts are clamped", () => {
  const disabled = calculateOptionalCosts({
    years: 1,
    includeRegisteredAgent: false,
    registeredAgentCost: 125,
    includeNameReservation: false,
    nameReservationCost: 25,
    expedited: false,
    expeditedCost: 50,
  });
  assert.deepEqual(disabled, { registeredAgent: 0, nameReservation: 0, expedited: 0 });

  const invalid = calculateOptionalCosts({
    years: 1,
    includeRegisteredAgent: true,
    registeredAgentCost: -100,
    includeNameReservation: true,
    nameReservationCost: Number.NaN,
    expedited: true,
    expeditedCost: Number.POSITIVE_INFINITY,
  });
  assert.deepEqual(invalid, { registeredAgent: 0, nameReservation: 0, expedited: 0 });
});

test("Vermont conditional minimum entity tax and Wyoming asset-based license tax are disclosed", () => {
  const vt = state("Vermont");
  assert.match(vt.notes, /\$250 annual minimum entity tax/i);
  assert.match(vt.notes, /not included in the fixed-fee calculator total/i);
  assert.ok(vt.additionalSources?.some((source) => source.url.includes("32/151/05921")));

  const wy = state("Wyoming");
  assert.match(wy.notes, /greater of \$60 or 0\.0002/i);
  assert.match(wy.notes, /not estimated/i);
});

test("all state records produce finite non-negative recurring and five-year estimates", () => {
  for (const item of STATE_FEES) {
    for (const years of [1, 3, 5]) {
      const recurring = calculateRecurringStateFees(item, years);
      assert.ok(Number.isFinite(recurring) && recurring >= 0, `Invalid ${years}-year recurring estimate for ${item.state}`);
    }
    const fiveYear = calculateFiveYearStateCost(item);
    assert.ok(Number.isFinite(fiveYear) && fiveYear >= 0, `Invalid five-year estimate for ${item.state}`);
  }
});


test("Washington deferred initial report fee is optional and never double-counted by default", () => {
  const wa = state("Washington");
  assert.equal(wa.formationFee, 200);
  assert.equal(wa.deferredInitialReportFee, 10);
  assert.equal(calculateDeferredInitialReportFee(wa, false), 0);
  assert.equal(calculateDeferredInitialReportFee(wa, true), 10);
  assert.equal(calculateDeferredInitialReportFee(state("Florida"), true), 0);
  assert.equal(calculateFiveYearStateCost(wa), 550);
});


test("West Virginia includes the $30 registration tax; $1 portal fee flagged unconfirmed", () => {
  const wv = state("West Virginia");
  assert.equal(wv.formationFee, 100);
  assert.equal(wv.requiredWithFormation, 30);
  assert.equal(wv.annualFee, 25);
  assert.match(wv.verificationNote, /CONFLICT/);
  assert.equal(calculateRecurringStateFees(wv, 1), 25);
  assert.equal(calculateFiveYearStateCost(wv), 255);
});

test("Week 2 corrections: KY LLET, GA/MA/NH/NC online totals, NV/NY/AL required charges, MI drop", () => {
  const ky = state("Kentucky");
  assert.equal(ky.franchiseTax, 175);
  assert.equal(calculateFiveYearStateCost(ky), 990);
  assert.equal(state("Georgia").formationFee, 110);
  assert.equal(state("Georgia").annualFee, 60);
  assert.equal(calculateFiveYearStateCost(state("Georgia")), 410);
  assert.equal(state("Massachusetts").formationFee, 520);
  assert.equal(state("Massachusetts").annualFee, 520);
  assert.equal(calculateFiveYearStateCost(state("Massachusetts")), 3120);
  assert.equal(state("New Hampshire").formationFee, 102);
  assert.equal(state("North Carolina").annualFee, 202);
  const nv = state("Nevada");
  assert.equal(nv.formationFee, 75);
  assert.equal(nv.requiredWithFormation, 350);
  assert.equal(calculateFiveYearStateCost(nv), 2175);
  const ny = state("New York");
  assert.equal(ny.requiredWithFormation, 50);
  assert.match(ny.notes, /IT-204-LL/);
  assert.equal(calculateFiveYearStateCost(ny), 268);
  assert.equal(state("Alabama").requiredWithFormation, 25);
  const mi = state("Michigan");
  assert.equal(mi.annualFeeAfterChange, 15);
  assert.equal(calculateFiveYearStateCost(mi), 135);
});
