import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const guideDirs = readdirSync(new URL("../src/app/guides", import.meta.url), {
  withFileTypes: true,
})
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

test("all 17 guides carry at least 2 external official citations", () => {
  assert.equal(guideDirs.length, 17);
  for (const dir of guideDirs) {
    const source = read(`src/app/guides/${dir}/page.tsx`);
    const external = [
      ...source.matchAll(/href="(https:\/\/[^"]+)"/g),
    ].map((match) => match[1]);
    const official = external.filter(
      (url) => !url.includes("getllccostcalculator.com"),
    );
    assert.ok(
      official.length >= 2,
      `${dir} has ${official.length} external citations, expected >= 2`,
    );
    assert.ok(
      source.includes("/llc-fees-2027-dataset"),
      `${dir} does not link the 2027 dataset`,
    );
    assert.ok(
      source.includes("/about/sources-and-methodology"),
      `${dir} does not link sources & methodology`,
    );
  }
});

test("no guide presents stale Delaware $300 or California first-year $800 as current", () => {
  for (const dir of guideDirs) {
    const source = read(`src/app/guides/${dir}/page.tsx`);
    // Delaware $300 may only appear as the old/raised-from figure.
    for (const match of source.matchAll(/Delaware[^.]{0,80}\$300(\s+or\s+\$400)?/g)) {
      assert.match(
        match[0],
        /old|raised|still show|out of date|was|from|or \$400/i,
        `${dir}: Delaware $300 presented as current: ${match[0]}`,
      );
    }
    // Any California $800 annual-tax claim must carry SB 122 first-year context.
    if (/California[^.]{0,120}\$800/.test(source)) {
      assert.match(
        source,
        /SB 122|first taxable year|first-year/i,
        `${dir}: California $800 without SB 122 first-year context`,
      );
    }
  }
});
