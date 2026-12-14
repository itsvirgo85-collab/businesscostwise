import type { FilingMethod } from "./stateCost.ts";

/**
 * Shareable calculator result state, encoded in URL query params so a
 * copied link restores the same result. Pure functions only — decoding
 * never trusts the params: unknown states, methods, periods and amounts
 * fall back to defaults instead of breaking the calculator.
 */

export interface CalculatorShareState {
  stateSlug: string;
  years: 1 | 3 | 5;
  filingMethod: FilingMethod;
  includeRegisteredAgent: boolean;
  registeredAgentCost: number;
  includeNameReservation: boolean;
  nameReservationCost: number;
  expedited: boolean;
  expeditedCost: number;
  includeDeferredInitialReport: boolean;
}

/** Sensible cap for a user-entered annual agent estimate ($/yr). */
export const MAX_AGENT_COST_PER_YEAR = 10000;
/** Cap for other user-entered one-off optional amounts ($). */
export const MAX_OPTIONAL_COST = 10000;

export function clampUserAmount(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, value));
}

function amountParam(params: URLSearchParams, key: string, max: number): number | null {
  const raw = params.get(key);
  if (raw == null || raw.trim() === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  return clampUserAmount(value, max);
}

export function encodeCalculatorShareState(state: CalculatorShareState): string {
  const params = new URLSearchParams();
  params.set("state", state.stateSlug);
  params.set("years", String(state.years));
  params.set("method", state.filingMethod);
  if (state.includeRegisteredAgent) {
    params.set(
      "agent",
      String(clampUserAmount(state.registeredAgentCost, MAX_AGENT_COST_PER_YEAR)),
    );
  }
  if (state.includeNameReservation) {
    params.set("name", String(clampUserAmount(state.nameReservationCost, MAX_OPTIONAL_COST)));
  }
  if (state.expedited) {
    params.set(
      "expedited",
      String(clampUserAmount(state.expeditedCost, MAX_OPTIONAL_COST)),
    );
  }
  if (state.includeDeferredInitialReport) {
    params.set("deferred", "1");
  }
  return params.toString();
}

export function decodeCalculatorShareState(
  search: string,
  validStateSlugs: ReadonlySet<string>,
  defaults: CalculatorShareState,
): CalculatorShareState {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);

  const stateSlug = params.get("state");
  const yearsRaw = params.get("years");
  const years: 1 | 3 | 5 =
    yearsRaw === "1" || yearsRaw === "3" || yearsRaw === "5"
      ? (Number(yearsRaw) as 1 | 3 | 5)
      : defaults.years;
  const methodRaw = params.get("method");
  const filingMethod: FilingMethod =
    methodRaw === "mail" || methodRaw === "online" ? methodRaw : defaults.filingMethod;

  const agent = amountParam(params, "agent", MAX_AGENT_COST_PER_YEAR);
  const name = amountParam(params, "name", MAX_OPTIONAL_COST);
  const expedited = amountParam(params, "expedited", MAX_OPTIONAL_COST);

  return {
    stateSlug:
      stateSlug != null && validStateSlugs.has(stateSlug) ? stateSlug : defaults.stateSlug,
    years,
    filingMethod,
    includeRegisteredAgent: agent != null,
    registeredAgentCost: agent ?? defaults.registeredAgentCost,
    includeNameReservation: name != null,
    nameReservationCost: name ?? defaults.nameReservationCost,
    expedited: expedited != null,
    expeditedCost: expedited ?? defaults.expeditedCost,
    includeDeferredInitialReport: params.get("deferred") === "1",
  };
}
