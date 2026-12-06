"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

// Client-side table for /llc-cost-by-state. Rows are computed server-side
// from stateFees.ts (see page.tsx) and passed in as plain data — no fee is
// hardcoded here. Sorting and filtering happen in the browser, not as fake
// controls: the sort select reorders the rows, the filter narrows them by
// state name, and the count line shows how many rows are visible.

export interface StateCostRow {
  slug: string;
  state: string;
  formationFee: number | null;
  annualFee: number | null;
  franchiseTax: number | null;
  annualFrequency: string;
  recurringFeeLabel: string | null;
  sourceUrl: string;
  sourceName: string;
  verifiedAt: string;
  fiveYearTotal: number;
  yearlyRecurring: number;
}

type SortKey = "name" | "formationAsc" | "formationDesc" | "recurringAsc";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "name", label: "Alphabetical (A–Z)" },
  { value: "formationAsc", label: "Cheapest formation fee first" },
  { value: "formationDesc", label: "Most expensive formation fee first" },
  { value: "recurringAsc", label: "Lowest recurring fee first" },
];

export default function StateCostTable({ rows }: { rows: StateCostRow[] }) {
  const [sort, setSort] = useState<SortKey>("name");
  const [filter, setFilter] = useState("");

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const filtered = q
      ? rows.filter((r) => r.state.toLowerCase().includes(q))
      : [...rows];
    const formation = (r: StateCostRow) =>
      r.formationFee ?? Number.POSITIVE_INFINITY;
    switch (sort) {
      case "formationAsc":
        return filtered.sort((a, b) => formation(a) - formation(b));
      case "formationDesc":
        return filtered.sort((a, b) => formation(b) - formation(a));
      case "recurringAsc":
        return filtered.sort((a, b) => a.yearlyRecurring - b.yearlyRecurring);
      default:
        return filtered.sort((a, b) => a.state.localeCompare(b.state));
    }
  }, [rows, sort, filter]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-sm font-medium text-slate-700">
          Sort by{" "}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Filter by state{" "}
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Type a state name…"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          />
        </label>
        <p className="text-sm text-slate-500">
          Showing {visible.length} of {rows.length} states
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">State</th>
              <th className="px-4 py-3 font-medium">Formation fee</th>
              <th className="px-4 py-3 font-medium">Recurring</th>
              <th className="px-4 py-3 font-medium">Frequency</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Verified</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((s) => (
              <tr key={s.slug} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">
                  <Link href={`/llc-cost-by-state/${s.slug}`} className="text-[#1769AA] hover:underline">
                    {s.state}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {s.formationFee != null ? `$${s.formationFee}` : "—"}
                </td>
                <td className="px-4 py-3">
                  <div>
                    {s.annualFrequency !== "none" && !(s.annualFee === 0 && s.franchiseTax != null) && (
                      <div>
                        {s.annualFee != null ? `$${s.annualFee}` : "Variable / not included"}{" "}
                        <span className="text-sm text-slate-500">
                          ({s.recurringFeeLabel ??
                            (s.annualFrequency === "biennial" ? "biennial filing" : "annual filing")})
                        </span>
                      </div>
                    )}
                    {s.franchiseTax != null && s.franchiseTax > 0 && (
                      <div>
                        ${s.franchiseTax}{" "}
                        <span className="text-sm text-slate-500">(annual franchise / entity tax)</span>
                      </div>
                    )}
                    {s.annualFrequency === "none" && !s.franchiseTax && "No fixed recurring filing fee"}
                  </div>
                </td>
                <td className="px-4 py-3 capitalize">
                  {s.annualFrequency === "none"
                    ? s.franchiseTax
                      ? "Annual tax"
                      : "None listed"
                    : s.annualFrequency}
                </td>
                <td className="px-4 py-3">
                  <a
                    href={s.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1769AA] hover:underline"
                  >
                    {s.sourceName.length > 28 ? s.sourceName.slice(0, 28) + "…" : s.sourceName}
                  </a>
                </td>
                <td className="px-4 py-3 text-slate-500">{s.verifiedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
