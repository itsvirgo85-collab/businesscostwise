import type { StateFee } from "@/data/stateFees";

export interface OptionalCostInputs {
  years: 1 | 3 | 5;
  includeRegisteredAgent: boolean;
  registeredAgentCost: number;
  includeNameReservation: boolean;
  nameReservationCost: number;
  expedited: boolean;
  expeditedCost: number;
}

export interface OptionalCostBreakdown {
  registeredAgent: number;
  nameReservation: number;
  expedited: number;
}

function safeNonNegativeAmount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/** How the formation filing is submitted. Dataset totals use "online". */
export type FilingMethod = "online" | "mail";

/**
 * Formation fee for the chosen filing method. A mail fee is only used where
 * a different mail/paper fee is stored in the verified data; otherwise the
 * online fee is returned — a mail fee is never invented.
 */
export function formationFeeForMethod(state: StateFee, method: FilingMethod = "online"): number {
  if (method === "mail" && state.formationFeeMail != null) {
    return safeNonNegativeAmount(state.formationFeeMail);
  }
  return safeNonNegativeAmount(state.formationFee ?? 0);
}

/**
 * Mail minus online formation fee, or null where no different mail fee is
 * published in the verified data. Negative means mail is cheaper.
 */
export function mailFormationFeeDifference(state: StateFee): number | null {
  if (state.formationFeeMail == null || state.formationFee == null) return null;
  return state.formationFeeMail - state.formationFee;
}

/** Calculate optional user-entered costs without allowing negative or non-finite amounts. */
export function calculateOptionalCosts(inputs: OptionalCostInputs): OptionalCostBreakdown {
  return {
    registeredAgent: inputs.includeRegisteredAgent
      ? safeNonNegativeAmount(inputs.registeredAgentCost) * inputs.years
      : 0,
    nameReservation: inputs.includeNameReservation
      ? safeNonNegativeAmount(inputs.nameReservationCost)
      : 0,
    expedited: inputs.expedited ? safeNonNegativeAmount(inputs.expeditedCost) : 0,
  };
}

/**
 * Estimate fixed state-level charges over a selected horizon.
 * Biennial filings are counted after year one unless the state requires an
 * initial filing during year one (for example, California's initial Statement
 * of Information due within 90 days). Variable taxes are not guessed.
 */
export function calculateRecurringStateFees(
  state: StateFee,
  years: 1 | 3 | 5,
  // Totals are 2027-planning figures (dataset checked 14 Dec 2026): the
  // projection starts in 2027 until the calendar passes it, so announced
  // 2027 changes (CA SB 122, MT waiver, MI fee drop) are counted correctly.
  referenceYear: number = Math.max(new Date().getFullYear(), 2027),
): number {
  let annualReportOrFee = 0;
  if (state.annualFrequency === "annual") {
    const firstBillableYear = state.annualFeeFirstYearExempt ? 1 : 0;
    for (let offset = firstBillableYear; offset < years; offset += 1) {
      const projectedYear = referenceYear + offset;
      const waiverApplies =
        state.annualFeeWaiverThroughYear != null &&
        projectedYear <= state.annualFeeWaiverThroughYear;
      const changeApplies =
        state.annualFeeChangeYear != null && projectedYear > state.annualFeeChangeYear;
      const fee = waiverApplies
        ? (state.annualFee ?? 0)
        : changeApplies
          ? (state.annualFeeAfterChange ?? state.annualFee ?? 0)
          : state.annualFeeWaiverThroughYear != null
            ? (state.annualFeeAfterWaiver ?? state.annualFee ?? 0)
            : (state.annualFee ?? 0);
      annualReportOrFee += fee;
    }
  }

  const biennialPayments =
    state.annualFrequency === "biennial"
      ? state.biennialInitialPayment
        ? Math.ceil(years / 2)
        : Math.floor(years / 2)
      : 0;
  const biennialReport = (state.annualFee ?? 0) * biennialPayments;
  const firstYearTaxApplies =
    state.franchiseTaxFirstYear != null &&
    referenceYear >= (state.franchiseTaxFirstYearFromYear ?? referenceYear) &&
    referenceYear <= (state.franchiseTaxFirstYearThroughYear ?? referenceYear);
  const annualEntityTax =
    (state.franchiseTax ?? 0) * years -
    (firstYearTaxApplies ? (state.franchiseTax ?? 0) - (state.franchiseTaxFirstYear ?? 0) : 0);

  return annualReportOrFee + biennialReport + annualEntityTax;
}

/**
 * Minimum state fees over the horizon for the chosen filing method.
 * Only the formation fee changes with method; recurring fees are counted
 * the same way the dataset methodology counts them (online basis).
 * Default "online" reproduces the dataset totals exactly.
 */
export function calculateStateCost(
  state: StateFee,
  years: 1 | 3 | 5,
  method: FilingMethod = "online",
): number {
  return (
    formationFeeForMethod(state, method) +
    (state.requiredWithFormation ?? 0) +
    calculateRecurringStateFees(state, years)
  );
}

export function calculateFirstYearStateCost(state: StateFee, method: FilingMethod = "online"): number {
  return calculateStateCost(state, 1, method);
}

export function calculateFiveYearStateCost(state: StateFee, method: FilingMethod = "online"): number {
  return calculateStateCost(state, 5, method);
}

export interface RenewalSummary {
  /** Fee charged per report filing, or null when the state has no report filing. */
  perFilingFee: number | null;
  frequencyLabel: string;
  /** Average recurring state cost per year over five years. */
  yearlyAverage: number;
  /** Total recurring state cost over five years (excludes the formation fee). */
  fiveYearRenewal: number;
}

/**
 * Plain-language renewal facts for the annual-report calculator and table.
 * All amounts come from the verified state record — no due-date or late-fee
 * data is invented here; those vary by state and formation date.
 */
export function getRenewalSummary(state: StateFee): RenewalSummary {
  const fiveYearRenewal = calculateRecurringStateFees(state, 5);
  return {
    perFilingFee: state.annualFrequency === "none" ? null : (state.annualFee ?? null),
    frequencyLabel:
      state.annualFrequency === "annual"
        ? "Every year"
        : state.annualFrequency === "biennial"
          ? "Every 2 years"
          : "No annual/biennial report",
    yearlyAverage: fiveYearRenewal / 5,
    fiveYearRenewal,
  };
}

/** Include Washington's $10 initial-report fee only when the filer defers it. */
export function calculateDeferredInitialReportFee(state: StateFee, includeDeferredInitialReport: boolean): number {
  if (!includeDeferredInitialReport) return 0;
  return safeNonNegativeAmount(state.deferredInitialReportFee ?? 0);
}
