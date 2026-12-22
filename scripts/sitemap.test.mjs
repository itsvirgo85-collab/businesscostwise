import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sitemapSource = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");

test("static sitemap URLs do not claim a fresh lastmod on every request", () => {
  const staticPagesBlock = sitemapSource.match(/const staticPages[\s\S]*?const statePages/)?.[0];
  assert.ok(staticPagesBlock, "Expected static sitemap mapping to exist");
  assert.doesNotMatch(staticPagesBlock, /lastModified:\s*now/);
});

test("state sitemap URLs carry the audit-batch change date", () => {
  // 22 Dec 2026 audit batch changed every state page (worked-example
  // ranking section), so all state URLs carry that true change date.
  assert.match(sitemapSource, /const auditLastMod = new Date\("2026-12-22"\)/);
  assert.match(sitemapSource, /lastModified: auditLastMod,/);
});

test("the Contact page remains included in the sitemap", () => {
  assert.match(sitemapSource, /path:\s*["']\/contact["']/);
});
