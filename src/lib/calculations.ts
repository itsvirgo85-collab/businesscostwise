import type { StateFee } from "../data/stateFees.ts";
import {
  calculateDeferredInitialReportFee,
  calculateFirstYearStateCost,
  calculateFiveYearStateCost,
  calculateOptionalCosts,
  calculateRecurringStateFees,
  formationFeeForMethod,
  mailFormationFeeDifference,
  type FilingMethod,
} from "./stateCost.ts";
import { clampUserAmount, MAX_AGENT_COST_PER_YEAR } from "./calculatorShare.ts";

function safeNonNegativeAmount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

export interface CalculatorInputs {
  state: StateFee;
  years: 1 | 3 | 5;
  /** Formation filing method; defaults to online (dataset basis). */
  filingMethod?: FilingMethod;
  includeRegisteredAgent: boolean;
  registeredAgentCost: number;
  includeNameReservation: boolean;
  nameReservationCost: number;
  expedited: boolean;
  expeditedCost: number;
  includeDeferredInitialReport?: boolean;
}

export interface CostBreakdown {
  formationFee: number;
  /** Online formation fee, for showing the mail/online difference. */
  formationFeeOnline: number;
  /** Stored mail formation fee, or null where none is published in our data. */
  formationFeeMail: number | null;
  filingMethod: FilingMethod;
  requiredWithFormation: number;
  requiredWithFormationLabel: string | null;
  registeredAgent: number;
  /** User-entered agent estimate per year (0 when not included). */
  registeredAgentAnnualCost: number;
  nameReservation: number;
  expedited: number;
  deferredInitialReport: number;
  firstYearRecurring: number;
  multiYearRecurring: number;
  /** Minimum state fees only (chosen method), before any optional amounts. */
  firstYearStateFees: number;
  fiveYearStateFees: number;
  /** State fees plus the user-entered agent estimate only. */
  firstYearWithAgent: number;
  fiveYearWithAgent: number;
  total: number;
  years: number;
  notes: string[];
  sources: { name: string; url: string }[];
}


/**
 * Educational estimate based on fixed state fee fields.
 * Variable income/net-worth taxes, publication, local licenses, federal taxes,
 * and professional fees are excluded unless separately entered by the user.
 */
export function calculateLLCCost(inputs: CalculatorInputs): CostBreakdown {
  const { state, years } = inputs;
  const filingMethod: FilingMethod = inputs.filingMethod ?? "online";
  const formation = formationFeeForMethod(state, filingMethod);
  const requiredWithFormation = safeNonNegativeAmount(state.requiredWithFormation ?? 0);
  const agentAnnualCost = inputs.includeRegisteredAgent
    ? clampUserAmount(inputs.registeredAgentCost, MAX_AGENT_COST_PER_YEAR)
    : 0;
  const optionalCosts = calculateOptionalCosts({
    ...inputs,
    registeredAgentCost: agentAnnualCost,
  });
  const ra = optionalCosts.registeredAgent;
  const nameRes = optionalCosts.nameReservation;
  const exp = optionalCosts.expedited;
  const deferredInitialReport = calculateDeferredInitialReportFee(state, inputs.includeDeferredInitialReport ?? false);

  const firstYearRecurring = calculateRecurringStateFees(state, 1);
  const multiYearRecurring = calculateRecurringStateFees(state, years);
  const recurringForPeriod = years === 1 ? firstYearRecurring : multiYearRecurring;
  const total = formation + requiredWithFormation + ra + nameRes + exp + deferredInitialReport + recurringForPeriod;
  const firstYearStateFees = calculateFirstYearStateCost(state, filingMethod);
  const fiveYearStateFees = calculateFiveYearStateCost(state, filingMethod);
  const notes: string[] = [
    state.notes,
    "Timing note: this is a fixed-fee budget estimate, not a filing calendar. Annual and biennial due dates depend on the formation date and state rules; a charge may fall before or after the exact 12-month anniversary. Confirm deadlines with the linked agency.",
  ];

  if (state.annualFrequency === "annual") {
    if (state.annualFee == null) {
      notes.push("An annual filing or fee may apply, but its fixed amount is not verified and is not included.");
    } else if (state.annualFee === 0) {
      if (state.annualFeeAfterWaiver != null && state.annualFeeWaiverThroughYear != null) {
        notes.push(
          `${state.recurringFeeLabel ?? "Annual filing"}: $0 through ${state.annualFeeWaiverThroughYear}; this projection assumes ${state.annualFeeAfterWaiver} per year after the waiver expires.`
        );
      } else {
        notes.push(`${state.recurringFeeLabel ?? "Annual filing"}: required annually; $0 state filing fee in this estimate.`);
      }
    } else {
      notes.push(`${state.recurringFeeLabel ?? "Annual report / recurring fee"}: ${state.annualFee} per year.`);
      if (state.annualFeeFirstYearExempt) {
        notes.push("The first annual report is not due in the formation year; this fee is excluded from the year-one estimate.");
      }
    }
  } else if (state.annualFrequency === "biennial" && (state.annualFee ?? 0) > 0) {
    const payments = state.biennialInitialPayment ? Math.ceil(years / 2) : Math.floor(years / 2);
    notes.push(
      state.biennialInitialPayment
        ? `${state.recurringFeeLabel ?? "Biennial filing"}: $${state.annualFee} initially within year one, then every two years (${payments} estimated payment(s) over ${years} years).`
        : `${state.recurringFeeLabel ?? "Biennial filing"}: $${state.annualFee} every two years (${payments} estimated payment(s) over ${years} years).`
    );
  } else if (state.annualFrequency === "none" && state.annualFee == null && state.franchiseTax == null) {
    notes.push("A recurring state fee has not been verified and is not included in this estimate.");
  } else if (state.annualFrequency === "none") {
    notes.push("No standard annual or biennial report fee is listed in the verified state data.");
  }

  if (state.franchiseTax != null && state.franchiseTax > 0) {
    notes.push(
      `Franchise / entity tax minimum or fixed amount: $${state.franchiseTax} per year. Any variable amount above this figure is not estimated.`
    );
  }
  if (requiredWithFormation > 0) {
    notes.push(
      `Required with formation: $${requiredWithFormation} (${state.requiredWithFormationLabel ?? "mandatory state charge"}), included in the total.`
    );
  }
  const mailDifference = mailFormationFeeDifference(state);
  if (filingMethod === "mail") {
    notes.push(
      mailDifference == null
        ? `By mail: no different mail formation fee is published in our verified data for ${state.state}, so the same $${formation} formation fee is used. Recurring fees are counted on the same basis as the dataset.`
        : `By mail: formation is $${formation} by mail vs $${state.formationFee} online (${mailDifference < 0 ? `$${Math.abs(mailDifference)} less` : `$${mailDifference} more`} by mail). Only the formation fee changes; recurring fees are counted on the same basis as the dataset.`,
    );
  }
  if (state.verificationNote) {
    notes.push(state.verificationNote);
  }
  if (deferredInitialReport > 0) {
    notes.push(`${state.deferredInitialReportLabel ?? "Deferred initial report"}: ${deferredInitialReport}.`);
  }
  if (state.formationIncludesRA) {
    notes.push("The state formation fee includes the registered-agent designation filing; it does not necessarily include a commercial agent service.");
  }
  if (inputs.includeRegisteredAgent && ra > 0) {
    notes.push(
      `Registered agent: $${agentAnnualCost}/year × ${years} year(s) — your own entered estimate, not a state fee. We do not recommend a provider.`,
    );
  }
  if (inputs.includeNameReservation && nameRes > 0) {
    notes.push(`Optional name reservation entered by user: $${nameRes}.`);
  }
  if (inputs.expedited && exp > 0) {
    notes.push(`Optional expedited processing entered by user: $${exp}.`);
  }

  return {
    formationFee: formation,
    formationFeeOnline: safeNonNegativeAmount(state.formationFee ?? 0),
    formationFeeMail: state.formationFeeMail ?? null,
    filingMethod,
    requiredWithFormation,
    requiredWithFormationLabel:
      requiredWithFormation > 0 ? (state.requiredWithFormationLabel ?? null) : null,
    registeredAgent: ra,
    registeredAgentAnnualCost: agentAnnualCost,
    nameReservation: nameRes,
    expedited: exp,
    deferredInitialReport,
    firstYearRecurring,
    multiYearRecurring,
    firstYearStateFees,
    fiveYearStateFees,
    firstYearWithAgent: firstYearStateFees + agentAnnualCost,
    fiveYearWithAgent: fiveYearStateFees + agentAnnualCost * 5,
    total,
    years,
    notes,
    sources: [
      { name: state.sourceName, url: state.sourceUrl },
      ...(state.additionalSources ?? []),
    ],
  };
}
