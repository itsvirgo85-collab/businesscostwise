import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STATE_FEES } from "../src/data/stateFees.ts";
import {
  calculateFirstYearStateCost,
  calculateFiveYearStateCost,
} from "../src/lib/stateCost.ts";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

// Minimal CSV row split: dataset fields with commas are quoted, but the
// columns asserted here (abbr, totals, status) never contain commas and
// sit before/after quoted text — parse with a quote-aware splitter.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (c === '"') {
        quoted = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r") {
      field += c;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...data] = rows.filter((r) => r.length > 1);
  return data.map((r) =>
    Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])),
  );
}

test("2027 dataset downloads exist with 51 rows and agree with site data", () => {
  const csvRows = parseCsv(read("public/data/llc-fees-2027-dataset.csv"));
  assert.equal(csvRows.length, 51);
  const json = JSON.parse(read("public/data/llc-fees-2027-dataset.json"));
  assert.equal(json.version, "2027.1");
  assert.equal(json.records.length, 51);

  const byAbbr = new Map(STATE_FEES.map((s) => [s.abbreviation, s]));
  for (const row of csvRows) {
    const state = byAbbr.get(row.abbr);
    assert.ok(state, `dataset row ${row.abbr} missing from STATE_FEES`);
    assert.equal(
      Number(row.formation_online),
      state.formationFee,
      `${row.abbr} formation fee differs between dataset and site data`,
    );
    assert.equal(
      Number(row.required_with_formation || 0),
      state.requiredWithFormation ?? 0,
      `${row.abbr} required-with-formation differs`,
    );
    assert.equal(
      Number(row.first_year_total_min),
      calculateFirstYearStateCost(state),
      `${row.abbr} first-year total differs between dataset and calculator`,
    );
    assert.equal(
      Number(row.five_year_total_min),
      calculateFiveYearStateCost(state),
      `${row.abbr} five-year total differs between dataset and calculator`,
    );
  }
});

test("dataset status: 48 verified, IN/NM/WV flagged conflict, Nebraska resolved", () => {
  const csvRows = parseCsv(read("public/data/llc-fees-2027-dataset.csv"));
  const conflict = csvRows.filter((r) => r.status === "CONFLICT").map((r) => r.abbr);
  assert.deepEqual(conflict.sort(), ["IN", "NM", "WV"]);
  assert.equal(csvRows.filter((r) => r.status === "VERIFIED").length, 48);
  const ne = csvRows.find((r) => r.abbr === "NE");
  assert.equal(Number(ne.annual_report_fee), 28);
  for (const abbr of ["IN", "NM", "WV"]) {
    const state = STATE_FEES.find((s) => s.abbreviation === abbr);
    assert.match(state.verificationNote ?? "", /CONFLICT/, `${abbr} must carry the flag`);
  }
});

test("dataset page, sitemap and internal links are registered", () => {
  const page = read("src/app/llc-fees-2027-dataset/page.tsx");
  assert.match(page, /LLC Fees by State 2027/);
  assert.match(page, /\/data\/llc-fees-2027-dataset\.csv/);
  assert.match(page, /\/data\/llc-fees-2027-dataset\.json/);
  assert.match(page, /14 December 2026/);
  assert.match(page, /SB 122/);
  const sitemap = read("src/app/sitemap.ts");
  assert.match(sitemap, /path: "\/llc-fees-2027-dataset", updated: true/);
  for (const path of [
    "src/app/llc-cost-calculator/page.tsx",
    "src/app/llc-cost-by-state/page.tsx",
    "src/app/cheapest-states-to-form-an-llc/page.tsx",
    "src/app/about/sources-and-methodology/page.tsx",
    "src/data/navigation.ts",
  ]) {
    assert.match(read(path), /\/llc-fees-2027-dataset/, `${path} must link the dataset`);
  }
});
