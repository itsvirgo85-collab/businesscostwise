import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStateBySlug, getVerifiedStates } from "@/data/stateFees";
import { STATE_HIGHLIGHTS } from "@/data/stateHighlights";
import { calculateFirstYearStateCost, calculateFiveYearStateCost, calculateRecurringStateFees } from "@/lib/stateCost";
import FaqJsonLd from "@/components/seo/FaqJsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import YearOneVsFiveYearCalculator from "@/components/calculators/YearOneVsFiveYearCalculator";
import RelatedCalculators from "@/components/calculators/RelatedCalculators";

type Props = { params: Promise<{ state: string }> };

export async function generateStaticParams() {
  return getVerifiedStates().map((s) => ({ state: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state: slug } = await params;
  const s = getStateBySlug(slug);
  if (!s || s.status !== "verified") return { title: "State not found", robots: { index: false } };

  const displayName = s.slug === "district-of-columbia" ? "District of Columbia" : s.state;
  const feeText =
    s.formationFee != null ? `$${s.formationFee} formation fee` : "formation costs";

  const description = `How much does it cost to form an LLC in ${displayName}? ${feeText}, recurring fees, renewal costs and 5-year totals, with official government source links.`;
  // District of Columbia's 20-character name pushes the full text over 164
  // chars, so long names get the shorter variant (still 150–164 chars).
  const shortDescription = `How much does it cost to form an LLC in ${displayName}? ${feeText}, recurring fees, 5-year totals, with official government source links.`;

  // Phase 1 pushes (15 Dec 2026, locked SEMrush shortlist): the five
  // highest-opportunity state pages lead with their exact search phrasing,
  // keeping the 2027 fee-in-title treatment. All figures interpolate from
  // stateFees.ts — never literals.
  const phase1Titles: Record<string, string> = {
    ohio: `Ohio LLC Cost 2027 — $${s.formationFee} Formation Fee, No Annual Report`,
    florida: `Cost to Form an LLC in Florida 2027 — $${s.formationFee} Formation Fee`,
    texas: `LLC Cost in Texas 2027 — $${s.formationFee} Formation Fee & Annual Fees`,
    california: `How Much Does an LLC Cost in California 2027? $${s.formationFee} to Form`,
    illinois: `How Much Does an LLC Cost in Illinois 2027? $${s.formationFee} to Form`,
    // Phase 2 pushes (15 Dec 2026, Moeez "continue"): Georgia + Delaware.
    georgia: `How Much Does an LLC Cost in Georgia 2027? $${s.formationFee} to Form`,
    delaware: `Delaware LLC Cost 2027 — $${s.formationFee} to Form, $${s.franchiseTax} Annual Tax`,
    // Phase 3 pushes (15 Dec 2026, Moeez approved): Montana + Nevada + Wyoming.
    montana: `Montana LLC Formation Costs and Fees 2027 — $${s.formationFee} to Form`,
    nevada: `Nevada LLC Cost 2027 — $${(s.formationFee ?? 0) + (s.requiredWithFormation ?? 0)} to Form, $${s.annualFee} a Year`,
    wyoming: `Wyoming LLC Cost 2027 — $${s.formationFee} Formation & $${s.annualFee} Annual Fee`,
  };
  const phase1Descriptions: Record<string, string> = {
    ohio: `Ohio LLC cost in 2027: $${s.formationFee} to form, no annual report fee, and the estimated 5-year state total, with official Ohio government source links.`,
    florida: `Cost to form an LLC in Florida in 2027: $${s.formationFee} formation fee, $${s.annualFee} annual report, year-one and 5-year totals, with official source links.`,
    texas: `LLC cost in Texas in 2027: $${s.formationFee} formation fee, $0 annual information report, and the estimated 5-year state total, with official source links.`,
    california: `How much does an LLC cost in California in 2027? $${s.formationFee} formation fee plus the $${s.franchiseTax} annual LLC tax ($${s.franchiseTaxFirstYear} in year one, 2027–2029), with 5-year totals.`,
    illinois: `How much does an LLC cost in Illinois in 2027? $${s.formationFee} formation fee, $${s.annualFee} annual report, year-one and 5-year totals, with official source links.`,
    georgia: `How much does an LLC cost in Georgia in 2027? $${s.formationFee} formation fee, $${s.annualFee} annual registration, year-one and 5-year totals, with official source links.`,
    delaware: `Delaware LLC cost in 2027: $${s.formationFee} formation fee plus the $${s.franchiseTax} annual LLC tax (no annual report), year-one and 5-year totals, with official source links.`,
    montana: `Montana LLC formation costs and fees in 2027: $${s.formationFee} to form, annual report fee waived on time through ${s.annualFeeWaiverThroughYear} (standard $${s.annualFeeAfterWaiver}), and the estimated 5-year state total.`,
    nevada: `Nevada LLC cost in 2027: $${s.formationFee} Articles of Organization plus $${s.requiredWithFormation} required at formation (initial list and State Business License), then $${s.annualFee} a year to renew.`,
    wyoming: `Wyoming LLC cost in 2027: $${s.formationFee} formation fee plus the $${s.annualFee} minimum annual report license tax, year-one and 5-year totals, with official source links.`,
    // Striking-distance batch (22 Dec 2026): the remaining priority states
    // get the same treatment — formation + recurring + year-one/5-year
    // totals, all interpolated from stateFees.ts / stateCost.ts.
    "new-hampshire": `LLC cost in New Hampshire in 2027: $${s.formationFee} formation fee, $${s.annualFee} annual report, $${Math.round(calculateFirstYearStateCost(s))} in year one and $${Math.round(calculateFiveYearStateCost(s))} over five years, with official government source links.`,
    michigan: `LLC cost in Michigan in 2027: $${s.formationFee} formation fee, $${s.annualFee} annual statement, $${Math.round(calculateFirstYearStateCost(s))} in year one and $${Math.round(calculateFiveYearStateCost(s))} over five years, with official government source links.`,
    utah: `LLC cost in Utah in 2027: $${s.formationFee} formation fee, $${s.annualFee} annual report, $${Math.round(calculateFirstYearStateCost(s))} in year one and $${Math.round(calculateFiveYearStateCost(s))} over five years in state fees, with official government source links.`,
    arizona: `LLC cost in Arizona in 2027: $${s.formationFee} formation fee and no annual report, so $${Math.round(calculateFirstYearStateCost(s))} in year one and $${Math.round(calculateFiveYearStateCost(s))} over five years in state fees, with official source links.`,
    wisconsin: `LLC cost in Wisconsin in 2027: $${s.formationFee} online formation fee, $${s.annualFee} annual report, $${Math.round(calculateFirstYearStateCost(s))} in year one and $${Math.round(calculateFiveYearStateCost(s))} over five years, with official government source links.`,
    alaska: `LLC cost in Alaska in 2027: $${s.formationFee} formation fee, $${s.annualFee} biennial report, $${Math.round(calculateFirstYearStateCost(s))} in year one and $${Math.round(calculateFiveYearStateCost(s))} over five years in state fees, with official source links.`,
  };

  return {
    title: {
      absolute: (() => {
        if (phase1Titles[s.slug]) return phase1Titles[s.slug];
        const full = `LLC Cost in ${displayName} 2027 — $${s.formationFee} Formation Fee & Annual Fees`;
        // CTR trim (Screaming Frog audit 20 Dec 2026): 19 long state names
        // pushed this template past 60 chars; shorter form keeps the
        // keyword, year and fee. Shorter titles are untouched.
        if (full.length <= 60) return full;
        const trimmed = `LLC Cost in ${displayName} 2027 — $${s.formationFee} to Form & Annual Fees`;
        // District of Columbia is long enough to need the shortest form.
        return trimmed.length <= 60
          ? trimmed
          : `LLC Cost in ${displayName} 2027 — $${s.formationFee} to Form`;
      })(),
    },
    description:
      phase1Descriptions[s.slug] ??
      (description.length <= 164 ? description : shortDescription),
    alternates: { canonical: `/llc-cost-by-state/${s.slug}` },
    openGraph: {
      title: `LLC Cost in ${displayName} — Filing & Annual Fees`,
      description: `Official ${displayName} LLC formation and recurring costs with government source links.`,
      type: "article",
      url: `/llc-cost-by-state/${s.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `LLC Cost in ${displayName} — Filing & Annual Fees`,
      description: `Official ${displayName} LLC formation and recurring costs with government source links.`,
      },
  };
}

export default async function StateCostPage({ params }: Props) {
  const { state: slug } = await params;
  const s = getStateBySlug(slug);
  if (!s || s.status !== "verified") notFound();

  const yearlyApprox = calculateRecurringStateFees(s, 5) / 5;
  const fiveYear = calculateFiveYearStateCost(s);
  const firstYearStateCost = calculateFirstYearStateCost(s);
  const delawareFee = getStateBySlug("delaware")!;
  const newMexicoFee = getStateBySlug("new-mexico")!;

  // Striking-distance batch (22 Dec 2026): the nine priority state pages
  // cross-link to their four nearest priority siblings (circular, two on
  // each side), so every link is reciprocal and each of the nine receives
  // four in-cluster links with fee-bearing anchors. Fees come from
  // stateFees.ts — never literals.
  const prioritySlugs = [
    "new-hampshire",
    "michigan",
    "utah",
    "arizona",
    "wisconsin",
    "alaska",
    "illinois",
    "wyoming",
    "delaware",
  ];
  const priorityIndex = prioritySlugs.indexOf(s.slug);
  const prioritySiblings =
    priorityIndex === -1
      ? []
      : [-2, -1, 1, 2]
          .map(
            (offset) =>
              getStateBySlug(
                prioritySlugs[
                  (priorityIndex + offset + prioritySlugs.length) % prioritySlugs.length
                ],
              ),
          )
          .filter(
            (sibling): sibling is NonNullable<typeof sibling> =>
              sibling != null && sibling.status === "verified",
          );

  const verifiedSorted = [...getVerifiedStates()].sort((a, b) => a.state.localeCompare(b.state));
  const currentIndex = verifiedSorted.findIndex((item) => item.slug === s.slug);
  const prevState = verifiedSorted[(currentIndex - 1 + verifiedSorted.length) % verifiedSorted.length];
  const nextState = verifiedSorted[(currentIndex + 1) % verifiedSorted.length];

  // Worked example from the verified dataset (22 Dec 2026 audit batch):
  // where this state ranks on 5-year state cost among all 51 jurisdictions,
  // how it compares with the median, and its nearest neighbours in that
  // ranking. Every figure is computed from stateFees.ts — no literals, no
  // invented content — so each state page carries its own numbers.
  const rankedByFiveYear = [...getVerifiedStates()]
    .map((item) => ({ item, total: calculateFiveYearStateCost(item) }))
    .sort((a, b) => a.total - b.total || a.item.state.localeCompare(b.item.state));
  const rankIndex = rankedByFiveYear.findIndex((entry) => entry.item.slug === s.slug);
  const fiveYearRank = rankIndex + 1;
  const medianFiveYear = rankedByFiveYear[Math.floor(rankedByFiveYear.length / 2)].total;
  const medianDiff = Math.round(fiveYear - medianFiveYear);
  const cheaperNeighbour = rankIndex > 0 ? rankedByFiveYear[rankIndex - 1] : null;
  const pricierNeighbour =
    rankIndex < rankedByFiveYear.length - 1 ? rankedByFiveYear[rankIndex + 1] : null;
  const threeYear = (s.formationFee ?? 0) + (s.requiredWithFormation ?? 0) + calculateRecurringStateFees(s, 3);

  const formationPosition =
    s.formationFee != null && s.formationFee <= 50
      ? "among the lowest in the country"
      : s.formationFee != null && s.formationFee >= 300
        ? "among the highest in the country"
        : "in the middle of the national range";
  const recurringSummary =
    s.annualFrequency === "annual"
      ? s.annualFee != null
        ? `a $${s.annualFee} annual report`
        : "an annual report"
      : s.annualFrequency === "biennial"
        ? s.annualFee != null
          ? `a $${s.annualFee} biennial report`
          : "a biennial report"
        : s.franchiseTax != null
          ? `a $${s.franchiseTax} annual franchise/entity tax and no annual report`
          : "no recurring filing fee";
  const costProfile =
    s.formationFee != null
      ? `Cost profile: ${s.state} charges a $${s.formationFee} formation fee, ${formationPosition} (national formation fees run $35–$520 online), with ${recurringSummary}. The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}.`
      : `Cost profile: ${s.state} has ${recurringSummary}. The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}.`;

  const annualReportAnswer =
    s.annualFrequency === "annual"
      ? s.annualFee != null
        ? `Yes. ${s.state} requires a $${s.annualFee} annual report.`
        : `Yes. ${s.state} requires an annual report.`
      : s.annualFrequency === "biennial"
        ? s.annualFee != null
          ? `Yes. ${s.state} requires a $${s.annualFee} biennial report.`
          : `Yes. ${s.state} requires a biennial report.`
        : s.franchiseTax != null
          ? `No annual report is required, but a $${s.franchiseTax} annual franchise/entity tax applies.`
          : `No. ${s.state} does not require an annual report and has no recurring filing fee.`;

  const renewalAnswer =
    s.slug === "nevada"
      ? `Renewing an LLC in Nevada costs $350 a year — the $150 Annual List of Managers or Members plus the $200 State Business License renewal. Both are due by the last day of the anniversary month of formation. Late renewal can add penalties, so file before the deadline.`
      : s.annualFrequency === "annual"
        ? s.annualFee != null && s.annualFee > 0
          ? `Renewing an LLC in ${s.state} costs $${s.annualFee} — that is the annual report renewal fee, due each year to keep the LLC in good standing.${s.franchiseTax != null ? ` A separate $${s.franchiseTax} annual franchise/entity tax also applies.` : ""} Late renewal can add penalties, so file before the state deadline.`
          : `The annual report renewal itself has a $0 filing fee in ${s.state} in our verified data. A separate franchise or entity tax may still apply depending on revenue or tax election, so confirm the current renewal rules on the official state website.`
        : s.annualFrequency === "biennial"
          ? s.annualFee != null && s.annualFee > 0
            ? `Renewing an LLC in ${s.state} costs $${s.annualFee} every two years — that is the biennial report renewal fee.${s.franchiseTax != null ? ` A separate $${s.franchiseTax} annual franchise/entity tax also applies.` : ""} Late renewal can add penalties, so file before the state deadline.`
            : `The biennial report renewal itself has a $0 filing fee in ${s.state} in our verified data. A separate franchise or entity tax may still apply, so confirm the current renewal rules on the official state website.`
          : s.franchiseTax != null
            ? `There is no annual report to renew in ${s.state}, but keeping the LLC in good standing still costs $${s.franchiseTax} a year — the annual franchise/entity tax.`
            : `There is no fixed renewal filing fee for an LLC in ${s.state} in our verified data — no annual report is required and no recurring filing fee is listed. Other taxes or local fees may still apply, so confirm the current rules on the official state website.`;

  const faqs = [
    {
      question: `How much does it cost to form an LLC in ${s.state}?`,
      answer:
        s.formationFee != null
          ? `The verified state formation filing fee for ${s.state} is $${s.formationFee}. Recurring report fees or franchise taxes may apply after formation. Confirm the current amount on the official state website before filing.`
          : `Formation fee data for ${s.state} should be confirmed on the official state website. Recurring report fees or franchise taxes may also apply.`,
    },
    {
      question: `What is the estimated 5-year cost of an LLC in ${s.state}?`,
      answer:
        s.formationFee != null
          ? `The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()} — a $${s.formationFee} formation fee plus $${Math.round(calculateRecurringStateFees(s, 5)).toLocaleString()} in recurring fees over five years.`
          : `The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}. Confirm the current figures on the official state website before filing.`,
    },
    {
      question: `Does ${s.state} require an annual report?`,
      answer: annualReportAnswer,
    },
    {
      question: `How much does it cost to renew an LLC in ${s.state}?`,
      answer: renewalAnswer,
    },
    ...(s.slug === "wyoming"
      ? [
          {
            question: "What does a Wyoming LLC cost calculator show for a Wyoming LLC?",
            answer: `A Wyoming LLC costs $${s.formationFee} to form plus $${s.annualFee} a year, so $${Math.round(firstYearStateCost)} in year one and $${Math.round(fiveYear)} over five years in state fees alone, counting five annual payments. With a $125-a-year registered agent, the totals become $${Math.round(firstYearStateCost) + 125} in year one and $${Math.round(fiveYear) + 625} over five years. Compare the three low-cost states in the table below.`,
          },
        ]
      : []),
    ...(s.slug === "florida"
      ? [
          {
            question: "What is the cost for llc in florida?",
            answer: `Florida costs $${s.formationFee} to form and $${s.annualFee} a year for the annual report, so $${firstYearStateCost} in year one and about $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone. A late annual report adds a $400 penalty, so file on time. Use the calculator above for your exact year-one and five-year totals.`,
          },
        ]
      : []),
    ...(s.slug === "nebraska"
      ? [
          {
            question: "How to form an LLC in Nebraska?",
            answer: `File a Certificate of Organization with the Nebraska Secretary of State for $${s.formationFee} online ($110 in office). Then file a $${s.annualFee} biennial report in the first odd-numbered year after formation, and every other odd-numbered year after that. Publication requirements may also apply in Nebraska. Use the calculator above for your year-one and five-year totals.`,
          },
        ]
      : []),
    ...(s.slug === "new-jersey"
      ? [
          {
            question: "How to form an LLC in NJ?",
            answer: `File a Certificate of Formation with the New Jersey Division of Revenue for $${s.formationFee}, then file a $${s.annualFee} annual report each year, due on the last day of your formation month. The state fees total $${Math.round(firstYearStateCost)} in year one and $${Math.round(fiveYear)} over five years. Use the calculator above for your exact year-one and five-year totals.`,
          },
        ]
      : []),
    ...(s.slug === "texas"
      ? [
          {
            question: "How much does a Series LLC cost in Texas?",
            answer:
              "A Series LLC in Texas costs the same $300 state filing fee as a regular Texas LLC for the Certificate of Formation. A protected series is created in the company agreement with no extra state filing, while a registered series is filed separately with the Secretary of State for a further $300. Confirm the current fees on the official state website before filing.",
          },
        ]
      : []),
    ...(s.slug === "new-york"
      ? [
          {
            question: "How much does a PLLC cost in New York?",
            answer:
              "A PLLC (professional LLC) in New York costs $200 to file its Articles of Organization — the same state filing fee as a regular New York LLC. PLLCs are only for licensed professionals, need approval from the relevant licensing authority, and must still complete the newspaper publication requirement, which varies by county and is often the largest cost. Confirm the current requirements on the official state website.",
          },
        ]
      : []),
    ...(s.slug === "ohio"
      ? [
          {
            question: "How much does an LLC cost in Ohio?",
            answer: `An Ohio LLC costs $${s.formationFee} to form in state fees, and Ohio requires no annual report for LLCs, so the estimated 5-year state cost is also $${Math.round(fiveYear).toLocaleString()}. A registered agent, local licences or professional fees are separate. Confirm the current fee on the official Ohio Secretary of State website before filing.`,
          },
          {
            question: "What is the cost to start an LLC in Ohio?",
            answer: `The cost to start an LLC in Ohio is the $${s.formationFee} Articles of Organization filing fee. There is no Ohio annual report fee for LLCs after that, so year one and the 5-year state total are both $${Math.round(fiveYear).toLocaleString()} in state fees alone. Use the calculator above to add your own registered agent estimate.`,
          },
        ]
      : []),
    ...(s.slug === "florida"
      ? [
          {
            question: "How much does an LLC cost in Florida?",
            answer: `A Florida LLC costs $${s.formationFee} to form (including the registered agent designation) plus $${s.annualFee} a year for the annual report, so $${firstYearStateCost} in year one and about $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone. A late annual report adds a $400 penalty. Confirm current fees with the Florida Division of Corporations before filing.`,
          },
        ]
      : []),
    ...(s.slug === "texas"
      ? [
          {
            question: "How much does an LLC cost in Texas?",
            answer: `A Texas LLC costs $${s.formationFee} to form. Texas LLCs then file an annual Public Information Report or Ownership Information Report with a $0 state filing fee, so the estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()} before any franchise tax that may apply above the no-tax-due revenue threshold. Verify current requirements with the Texas Comptroller.`,
          },
          {
            question: "What is the LLC cost in Texas per year after formation?",
            answer: `After the $${s.formationFee} formation fee, the yearly state filing cost is $0 for the annual information report. Franchise tax only applies above the current no-tax-due revenue threshold and depends on revenue, so it is not estimated here. A registered agent or local licences are separate costs.`,
          },
        ]
      : []),
    ...(s.slug === "california"
      ? [
          {
            question: "How much does an LLC cost in California?",
            answer: `A California LLC costs $${s.formationFee} to form, plus the annual LLC tax — $${s.franchiseTaxFirstYear} in the first taxable year for LLCs whose first taxable year begins in 2027–2029 (SB 122), then $${s.franchiseTax} a year — and a $${s.annualFee} Statement of Information. For a 2027 formation that is about $${Math.round(firstYearStateCost).toLocaleString()} in year one and $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone. Confirm current amounts with the Franchise Tax Board.`,
          },
          {
            question: "What is the California LLC formation cost?",
            answer: `The California LLC formation cost is the $${s.formationFee} Articles of Organization (LLC-1) filing fee, plus a $${s.annualFee} initial Statement of Information due within 90 days. The larger cost is the annual LLC tax: $${s.franchiseTaxFirstYear} in the first taxable year for 2027–2029 formations, then $${s.franchiseTax} a year.`,
          },
          {
            question: "What is the LLC fee in California each year?",
            answer: `The recurring LLC fee in California is the $${s.franchiseTax} annual LLC tax ($${s.franchiseTaxFirstYear} in the first taxable year for LLCs whose first taxable year begins in 2027–2029), plus a $${s.annualFee} Statement of Information every two years. Additional income-based LLC fees can apply at higher California-source income and are not included in the fixed-fee estimate.`,
          },
        ]
      : []),
    ...(s.slug === "illinois"
      ? [
          {
            question: "How much does an LLC cost in Illinois?",
            answer: `An Illinois LLC costs $${s.formationFee} to form plus $${s.annualFee} a year for the annual report, so $${firstYearStateCost} in year one and $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone. Confirm current fees with the Illinois Secretary of State before filing.`,
          },
          {
            question: "What is the cost to start an LLC in Illinois?",
            answer: `The cost to start an LLC in Illinois is the $${s.formationFee} Articles of Organization filing fee, with a $${s.annualFee} annual report each year after that. Use the calculator above for year-one and 5-year totals with your own registered agent estimate added.`,
          },
          {
            question: "What is the Illinois LLC formation cost?",
            answer: `The Illinois LLC formation cost is $${s.formationFee} for the Articles of Organization. The recurring cost is the $${s.annualFee} annual report, giving an estimated 5-year state total of $${Math.round(fiveYear).toLocaleString()}.`,
          },
        ]
      : []),
    ...(s.slug === "georgia"
      ? [
          {
            question: "How much does an LLC cost in Georgia?",
            answer: `A Georgia LLC costs $${s.formationFee} to form online (including the state service charge) plus $${s.annualFee} a year for the annual registration, so $${firstYearStateCost} in year one and $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone. The first annual registration is due between January 1 and April 1 of the year after formation. Confirm current fees with the Georgia Secretary of State before filing.`,
          },
          {
            question: "What is the cost to start an LLC in Georgia?",
            answer: `The cost to start an LLC in Georgia is the $${s.formationFee} Articles of Organization total online, with a $${s.annualFee} annual registration each year after that. Use the calculator above for year-one and 5-year totals with your own registered agent estimate added.`,
          },
          {
            question: "What is the Georgia LLC formation cost?",
            answer: `The Georgia LLC formation cost is $${s.formationFee} in total online for the Articles of Organization, including the state service charge. The recurring cost is the $${s.annualFee} annual registration, giving an estimated 5-year state total of $${Math.round(fiveYear).toLocaleString()}. Compare recurring charges on the LLC annual fees by state page.`,
          },
        ]
      : []),
    ...(s.slug === "delaware"
      ? [
          {
            question: "How much does a Delaware LLC cost?",
            answer: `A Delaware LLC costs $${s.formationFee} to form plus the $${s.franchiseTax} annual LLC tax, so $${firstYearStateCost} in year one and $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone. Delaware LLCs file no annual report, but the $${s.franchiseTax} tax is due every year by June 1. Confirm current amounts with the Delaware Division of Corporations before filing.`,
          },
          {
            question: "What are the Delaware LLC annual fees?",
            answer: `The Delaware LLC annual fee is the flat $${s.franchiseTax} annual LLC tax, due June 1 each year. There is no annual report filing for Delaware LLCs, so the $${s.franchiseTax} tax is the only recurring state charge in our verified data. A registered agent, if you hire one, is a separate private cost.`,
          },
          {
            question: "What is the Delaware LLC formation cost?",
            answer: `The Delaware LLC formation cost is the $${s.formationFee} Certificate of Formation filing fee. The larger cost is recurring: the $${s.franchiseTax} annual LLC tax, giving an estimated 5-year state total of $${Math.round(fiveYear).toLocaleString()}.`,
          },
        ]
      : []),
    ...(s.slug === "montana"
      ? [
          {
            question: "What are the Montana LLC formation costs and fees?",
            answer: `Montana LLC formation costs are the $${s.formationFee} Articles of Organization filing fee — the lowest formation fee in the country in our verified data. The annual report is still required each year by April 15, but Montana has waived the fee for on-time 2026 and ${s.annualFeeWaiverThroughYear} reports; the standard on-time fee is $${s.annualFeeAfterWaiver}. Assuming the $${s.annualFeeAfterWaiver} fee resumes after the waiver, the estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}. Confirm current fees with the Montana Secretary of State before filing.`,
          },
          {
            question: "What are the Montana LLC formation costs over five years?",
            answer: `About $${Math.round(fiveYear).toLocaleString()} in state fees: $${s.formationFee} to form, a $0 on-time annual report in ${s.annualFeeWaiverThroughYear} under the fee waiver, then the standard $${s.annualFeeAfterWaiver} annual report fee if the waiver is not extended. A registered agent or local licences are separate costs. Use the calculator above for your exact total.`,
          },
        ]
      : []),
    ...(s.slug === "nevada"
      ? [
          {
            question: "How much does a Nevada LLC cost?",
            answer: `A Nevada LLC costs $${(s.formationFee ?? 0) + (s.requiredWithFormation ?? 0)} in state charges at formation — $${s.formationFee} for the Articles of Organization plus $${s.requiredWithFormation} required with formation (${s.requiredWithFormationLabel?.toLowerCase()}) — then $${s.annualFee} a year to renew the annual list and State Business License. The estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}. Confirm current fees with the Nevada Secretary of State before filing.`,
          },
          {
            question: "What is the Nevada LLC formation cost?",
            answer: `The Nevada LLC formation cost is $${(s.formationFee ?? 0) + (s.requiredWithFormation ?? 0)} in total state charges: the $${s.formationFee} Articles of Organization filing fee is only part of it, because the initial list of managers/members and the State Business License ($${s.requiredWithFormation} together) are also due at formation. Renewal is $${s.annualFee} a year after that.`,
          },
        ]
      : []),
    ...(s.slug === "wyoming"
      ? [
          {
            question: "How much does a Wyoming LLC cost?",
            answer: `A Wyoming LLC costs $${s.formationFee} to form plus a $${s.annualFee} minimum annual report license tax, so $${Math.round(firstYearStateCost).toLocaleString()} in year one and $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone, counting five annual payments. The annual tax is the greater of $${s.annualFee} or a small percentage of qualifying Wyoming assets, so LLCs with a larger Wyoming asset base may owe more. Confirm current fees with the Wyoming Secretary of State before filing.`,
          },
          {
            question: "What is the Wyoming LLC formation cost?",
            answer: `The Wyoming LLC formation cost is the $${s.formationFee} Articles of Organization filing fee. The recurring cost is the $${s.annualFee} minimum annual report license tax, giving an estimated 5-year state total of $${Math.round(fiveYear).toLocaleString()}. Compare recurring charges on the LLC annual fees by state page.`,
          },
        ]
      : []),
    ...(s.slug === "nevada"
      ? [
          {
            question: "How much does an LLC cost in Las Vegas?",
            answer:
              "There is no separate Las Vegas LLC cost. Las Vegas is a city in Nevada, so an LLC formed there pays the Nevada state fees — a $425 typical initial cost ($75 Articles of Organization, $150 initial list and $200 State Business License) and $350 a year to renew. A separate City of Las Vegas business license may also be required, with fees that vary by business type; confirm with the city before budgeting.",
          },
        ]
      : []),
  ];

  const variableMeasured = [
    ...(s.formationFee != null
      ? [{ "@type": "PropertyValue", name: "Formation fee", value: s.formationFee }]
      : []),
    ...(s.annualFee != null
      ? [{ "@type": "PropertyValue", name: "Annual/report fee", value: s.annualFee }]
      : []),
    ...(s.franchiseTax != null
      ? [{ "@type": "PropertyValue", name: "Franchise/entity tax", value: s.franchiseTax }]
      : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `LLC Cost in ${s.state}`,
    description: `Educational overview of official LLC formation and recurring fees for ${s.state}.`,
    mainEntity: {
      "@type": "Dataset",
      name: `${s.state} LLC Fees`,
      description: `Formation fee, annual/biennial report fee, and franchise tax data for ${s.state} LLCs.`,
      variableMeasured,
    },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqJsonLd faqs={faqs} />

      <Breadcrumbs
        items={[
          { name: "Home", item: "/" },
          { name: "LLC Costs by State", item: "/llc-cost-by-state" },
          { name: s.state, item: `/llc-cost-by-state/${s.slug}` },
        ]}
      />

      <h1 className="text-3xl font-bold tracking-tight text-[#102A43]">
        {{
          ohio: "Ohio LLC Cost (2027)",
          florida: "Cost to Form an LLC in Florida (2027)",
          texas: "LLC Cost in Texas (2027)",
          california: "How Much Does an LLC Cost in California? (2027)",
          illinois: "How Much Does an LLC Cost in Illinois? (2027)",
          georgia: "How Much Does an LLC Cost in Georgia? (2027)",
          delaware: "Delaware LLC Cost (2027)",
          montana: "Montana LLC Formation Costs and Fees (2027)",
          nevada: "Nevada LLC Cost (2027)",
          wyoming: "Wyoming LLC Cost (2027)",
        }[s.slug] ?? `LLC Cost in ${s.state} (2027)`}
      </h1>

      <p className="mt-3 text-slate-600 leading-relaxed">
        Educational summary of published formation and recurring fees for a domestic LLC in {s.state}. Figures are linked to the primary government source and marked with the verification date. Always re-check the current schedule before filing.
      </p>

      {["ohio", "florida", "texas", "california", "illinois", "georgia", "delaware"].includes(s.slug) && (
        <p className="mt-3 text-slate-700 leading-relaxed">
          <strong>Direct answer:</strong> {s.state} charges ${s.formationFee} to
          form an LLC
          {s.annualFrequency === "annual" && s.annualFee != null && s.annualFee > 0
            ? ` and $${s.annualFee} a year for the annual ${s.slug === "georgia" ? "registration" : "report"}`
            : s.franchiseTax != null
              ? `, plus a $${s.franchiseTax} annual LLC tax${s.franchiseTaxFirstYear != null ? ` ($${s.franchiseTaxFirstYear} in the first taxable year for 2027–2029 formations)` : ""}${s.annualFee != null ? ` and a $${s.annualFee} Statement of Information` : " and no annual report"}`
              : s.annualFrequency === "none"
                ? " and requires no annual report for LLCs"
                : " with a $0 annual information report"}
          , so about ${Math.round(firstYearStateCost).toLocaleString()} in year
          one and ${Math.round(fiveYear).toLocaleString()} over five years in
          state fees alone. No different mail/paper formation fee is published
          in our verified data for {s.state}, so the same formation fee applies
          online or by mail. Compare every state in the{" "}
          <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
            2027 fee dataset
          </Link>
          , see the{" "}
          <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
            cheapest state to form an LLC
          </Link>
          , compare{" "}
          <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
            LLC annual fees by state
          </Link>
          , or price your exact total with the{" "}
          <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
            LLC cost calculator
          </Link>
          .
        </p>
      )}

      {["montana", "nevada", "wyoming"].includes(s.slug) && (
        <p className="mt-3 text-slate-700 leading-relaxed">
          <strong>Direct answer:</strong>{" "}
          {s.slug === "montana" &&
            `Montana charges $${s.formationFee} to form an LLC — the lowest formation fee in our verified data. An annual report is still required every year by April 15, but the fee is waived for on-time reports through ${s.annualFeeWaiverThroughYear}; the standard on-time fee is $${s.annualFeeAfterWaiver}. Assuming that fee resumes after the waiver, the estimated 5-year state cost is $${Math.round(fiveYear).toLocaleString()}.`}
          {s.slug === "nevada" &&
            `A Nevada LLC costs $${(s.formationFee ?? 0) + (s.requiredWithFormation ?? 0)} in state charges at formation — $${s.formationFee} for the Articles of Organization plus $${s.requiredWithFormation} required with formation (${s.requiredWithFormationLabel?.toLowerCase()}) — then $${s.annualFee} a year to renew the annual list and State Business License, for an estimated 5-year state cost of $${Math.round(fiveYear).toLocaleString()}.`}
          {s.slug === "wyoming" &&
            `Wyoming charges $${s.formationFee} to form an LLC plus a $${s.annualFee} minimum annual report license tax, so about $${Math.round(firstYearStateCost).toLocaleString()} in year one and $${Math.round(fiveYear).toLocaleString()} over five years in state fees alone.`}{" "}
          No different mail/paper formation fee is published in our verified
          data for {s.state}, so the same formation fee applies online or by
          mail. Compare every state in the{" "}
          <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
            2027 fee dataset
          </Link>
          , see the{" "}
          <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
            cheapest state to form an LLC
          </Link>
          , compare{" "}
          <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
            LLC annual fees by state
          </Link>
          , or price your exact total with the{" "}
          <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
            LLC cost calculator
          </Link>
          .
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/llc-cost-calculator"
          className="inline-flex min-h-[48px] items-center rounded-lg bg-[#102A43] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1769AA]"
        >
          Open calculator
        </Link>
        <Link
          href="/how-to-form-an-llc"
          className="inline-flex min-h-[48px] items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-[#1769AA]"
        >
          How to form an LLC
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Formation fee</p>
          <p className="mt-1 text-3xl font-bold text-[#102A43]">
            {s.formationFee != null ? `$${s.formationFee}` : "Not verified"}
          </p>
          <p className="mt-1 text-xs text-slate-500">One-time state filing (online)</p>
          {s.requiredWithFormation != null && s.requiredWithFormation > 0 && (
            <p className="mt-2 text-sm font-semibold text-[#102A43]">
              + ${s.requiredWithFormation}{" "}
              <span className="text-xs font-normal text-slate-500">
                required with formation — {s.requiredWithFormationLabel}
              </span>
            </p>
          )}
          {s.formationFeeMail != null && (
            <p className="mt-1 text-xs text-slate-500">
              By mail/paper: ${s.formationFeeMail}
            </p>
          )}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Recurring state obligations
          </p>
          <div className="mt-2 space-y-2 text-sm font-semibold text-[#102A43]">
            {s.annualFrequency !== "none" && (
              <p>
                {s.annualFee != null ? `$${s.annualFee}` : "Variable / not included"}
                <span className="ml-2 text-xs font-normal text-slate-500">
                  {s.recurringFeeLabel ??
                    (s.annualFrequency === "biennial" ? "Biennial filing" : "Annual filing")}
                </span>
              </p>
            )}
            {s.franchiseTax != null && s.franchiseTax > 0 && (
              <p>
                ${s.franchiseTax}/year
                <span className="ml-2 text-xs font-normal text-slate-500">
                  Franchise / entity tax minimum or fixed amount
                </span>
              </p>
            )}
            {s.annualFrequency === "none" && !s.franchiseTax && (
              <p>No fixed recurring filing fee listed</p>
            )}
          </div>
        </div>
      </div>

      {s.franchiseTax != null && s.franchiseTax > 0 && (
        <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
          <strong>Franchise / privilege tax:</strong> ${s.franchiseTax}
          {s.slug === "california" &&
            " a year — reduced to $400 in the first taxable year for LLCs whose first taxable year begins in 2027–2029 (SB 122); totals here assume a 2027 formation"}
        </div>
      )}

      {s.verificationNote && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Verification flag:</strong> {s.verificationNote}
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">Estimated multi-year state cost</h2>
        <p className="mt-2 text-sm text-slate-600">
          Approximate total of formation fee + recurring state charges. The annualized figure divides the five-year recurring charges by five; actual filing dates depend on the formation date and state deadlines. Does not include registered agent, publication, local licenses, or professional fees.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Horizon</th>
                <th className="px-4 py-3 font-medium">Est. state cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3">Year 1 (formation + recurring)</td>
                <td className="px-4 py-3 font-semibold">
                  ${Math.round(firstYearStateCost).toLocaleString()}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3">Average recurring cost per year (5-year estimate)</td>
                <td className="px-4 py-3 font-semibold">${Math.round(yearlyApprox)}</td>
              </tr>
              <tr>
                <td className="px-4 py-3">Est. 5-year total</td>
                <td className="px-4 py-3 font-semibold">
                  ${Math.round(fiveYear).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">
          Worked example: {s.state} LLC over five years
        </h2>
        <p className="mt-2 text-sm text-slate-700 leading-relaxed">
          Forming in {s.state} in 2027 costs $
          {Math.round(firstYearStateCost).toLocaleString()} in state fees in
          year one
          {s.formationFee != null && (
            <>
              {" "}
              (the ${s.formationFee} formation fee
              {(s.requiredWithFormation ?? 0) > 0 &&
                ` plus $${s.requiredWithFormation} required with formation`}
              {calculateRecurringStateFees(s, 1) > 0 &&
                ` plus $${Math.round(calculateRecurringStateFees(s, 1)).toLocaleString()} in first-year recurring charges`}
              )
            </>
          )}
          , rising to ${Math.round(threeYear).toLocaleString()} by the end of
          year three and ${Math.round(fiveYear).toLocaleString()} by the end
          of year five. That 5-year total ranks {s.state} #{fiveYearRank} of{" "}
          {rankedByFiveYear.length} jurisdictions in our verified dataset
          (cheapest first) —{" "}
          {medianDiff === 0
            ? `exactly the $${Math.round(medianFiveYear).toLocaleString()} national median`
            : `$${Math.abs(medianDiff).toLocaleString()} ${medianDiff < 0 ? "below" : "above"} the $${Math.round(medianFiveYear).toLocaleString()} national median`}
          .
          {cheaperNeighbour && (
            <>
              {" "}
              The next-cheaper state is{" "}
              <Link
                href={`/llc-cost-by-state/${cheaperNeighbour.item.slug}`}
                className="text-[#1769AA] hover:underline"
              >
                {cheaperNeighbour.item.state} at $
                {Math.round(cheaperNeighbour.total).toLocaleString()} over five
                years
              </Link>
              .
            </>
          )}
          {pricierNeighbour && (
            <>
              {" "}
              The next-pricier state is{" "}
              <Link
                href={`/llc-cost-by-state/${pricierNeighbour.item.slug}`}
                className="text-[#1769AA] hover:underline"
              >
                {pricierNeighbour.item.state} at $
                {Math.round(pricierNeighbour.total).toLocaleString()} over five
                years
              </Link>
              .
            </>
          )}{" "}
          See the full ranking on the{" "}
          <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
            cheapest states to form an LLC
          </Link>{" "}
          page, or the underlying figures in the{" "}
          <Link href="/llc-fees-2027-dataset" className="text-[#1769AA] hover:underline">
            2027 LLC fee dataset
          </Link>
          .
        </p>
      </section>

      <div className="mt-8">
        <YearOneVsFiveYearCalculator defaultStateSlug={s.slug} compact />
      </div>

      {slug === "wyoming" && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-[#102A43]">
            Wyoming LLC cost calculator — Wyoming vs Delaware vs New Mexico
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Wyoming costs ${s.formationFee} to form plus ${s.annualFee} a year
            (the $60 minimum annual report license tax). The table compares the
            three lowest-cost states in state fees alone, and with a $125-a-year
            registered agent. Five-year totals count five recurring payments.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">State</th>
                  <th className="px-4 py-3 font-medium">Formation</th>
                  <th className="px-4 py-3 font-medium">Recurring / year</th>
                  <th className="px-4 py-3 font-medium">Year 1 (state only)</th>
                  <th className="px-4 py-3 font-medium">5-year (state only)</th>
                  <th className="px-4 py-3 font-medium">Year 1 with agent</th>
                  <th className="px-4 py-3 font-medium">5-year with agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-3 font-semibold">Wyoming</td>
                  <td className="px-4 py-3">${s.formationFee}</td>
                  <td className="px-4 py-3">${s.annualFee}</td>
                  <td className="px-4 py-3">${Math.round(firstYearStateCost).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold">${Math.round(fiveYear).toLocaleString()}</td>
                  <td className="px-4 py-3">${Math.round(firstYearStateCost) + 125}</td>
                  <td className="px-4 py-3 font-semibold">${Math.round(fiveYear) + 625}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold">New Mexico</td>
                  <td className="px-4 py-3">${newMexicoFee.formationFee}</td>
                  <td className="px-4 py-3">$0</td>
                  <td className="px-4 py-3">
                    ${Math.round(calculateFirstYearStateCost(newMexicoFee)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Math.round(calculateFiveYearStateCost(newMexicoFee)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    ${Math.round(calculateFirstYearStateCost(newMexicoFee)) + 125}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Math.round(calculateFiveYearStateCost(newMexicoFee)) + 625}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold">Delaware</td>
                  <td className="px-4 py-3">${delawareFee.formationFee}</td>
                  <td className="px-4 py-3">${delawareFee.franchiseTax}</td>
                  <td className="px-4 py-3">
                    ${Math.round(calculateFirstYearStateCost(delawareFee)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Math.round(calculateFiveYearStateCost(delawareFee)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    ${Math.round(calculateFirstYearStateCost(delawareFee)) + 125}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Math.round(calculateFiveYearStateCost(delawareFee)) + 625}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-slate-600">
            Delaware&apos;s recurring figure is its ${delawareFee.franchiseTax}{" "}
            yearly LLC tax — Delaware LLCs file no annual report. New Mexico has
            no annual report fee. Founders outside the US can price the same
            three states in their home currency with the{" "}
            <Link href="/tools/non-resident-llc-cost-calculator?state=wyoming" className="text-[#1769AA] hover:underline">
              Non-Resident LLC Cost Calculator
            </Link>
            .
          </p>
        </section>
      )}

      {s.notes && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-[#102A43]">Important notes for {s.state}</h2>
          <p className="mt-2 text-sm text-slate-700 leading-relaxed">{s.notes}</p>
          {STATE_HIGHLIGHTS[s.slug] && (
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">{STATE_HIGHLIGHTS[s.slug]}</p>
          )}
        </section>
      )}

      <p className="mt-4 text-sm text-slate-700 leading-relaxed">{costProfile}</p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">
          LLC renewal cost in {s.state}
        </h2>
        <p className="mt-2 text-sm text-slate-700 leading-relaxed">{renewalAnswer}</p>
        <p className="mt-2 text-sm">
          See the full comparison on{" "}
          <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
            Annual Report Requirements by State
          </Link>
          .
        </p>
      </section>

      <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-medium">Official source</p>
        <p className="mt-1">
          <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
            {s.sourceName}
          </a>
          {s.additionalSources?.map((source) => (
            <span key={source.url}>
              {" "}·{" "}
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline">
                {source.name}
              </a>
            </span>
          ))}
          {" · "}Verified {s.verifiedAt}. Always re-check the current fee schedule before filing or budgeting.
        </p>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">What else can affect total cost?</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          <li className="flex gap-2">
            <span className="text-[#1769AA]">•</span>
            <span>
              <strong>Registered agent</strong> — required in every state. Some owners serve as their own agent if they have a qualifying in-state address; commercial services are optional and typically charged separately.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-[#1769AA]">•</span>
            <span>
              <strong>Publication</strong> — required in a few states and can add cost in year one.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-[#1769AA]">•</span>
            <span>
              <strong>Local licenses</strong> — city or county business licenses are separate from state formation fees.
            </span>
          </li>
        </ul>
        <p className="mt-3 text-sm">
          See the overview on{" "}
          <Link href="/hidden-costs-of-forming-an-llc" className="text-[#1769AA] hover:underline">
            Hidden Costs of Forming an LLC
          </Link>
          .
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-[#102A43]">Frequently asked questions</h2>
        <div className="mt-6 space-y-4">
          {faqs.map((f, i) => (
            <details key={i} className="group rounded-xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer list-none font-semibold text-[#102A43]">
                <span className="flex items-center justify-between">
                  {f.question}
                  <span className="ml-4 text-slate-400 transition group-open:rotate-180">▼</span>
                </span>
              </summary>
              <p className="mt-3 text-slate-600 leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <RelatedCalculators stateName={s.state} />

      {prioritySiblings.length > 0 && (
        <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-lg font-semibold text-[#102A43]">
            Compare other popular state LLC costs
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {prioritySiblings.map((sibling) => (
              <li key={sibling.slug}>
                <Link
                  href={`/llc-cost-by-state/${sibling.slug}`}
                  className="text-[#1769AA] hover:underline"
                >
                  {sibling.state} LLC cost — ${sibling.formationFee} formation
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-[#102A43]">Related educational pages</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <Link href="/llc-cost-calculator" className="text-[#1769AA] hover:underline">
              LLC Cost Calculator
            </Link>
          </li>
          <li>
            <Link href="/how-to-form-an-llc" className="text-[#1769AA] hover:underline">
              How to Form an LLC
            </Link>
          </li>
          <li>
            <Link href="/how-much-does-it-cost-to-start-an-llc" className="text-[#1769AA] hover:underline">
              How Much Does It Cost to Start an LLC?
            </Link>
          </li>
          <li>
            <Link href="/cheapest-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Cheapest States to Form an LLC
            </Link>
          </li>
          <li>
            <Link href="/most-expensive-states-to-form-an-llc" className="text-[#1769AA] hover:underline">
              Most Expensive States
            </Link>
          </li>
          <li>
            <Link href="/annual-report-requirements-by-state" className="text-[#1769AA] hover:underline">
              Annual Report Requirements by State
            </Link>
          </li>
          <li>
            <Link href="/llc-cost-by-state" className="text-[#1769AA] hover:underline">
              All states comparison table
            </Link>
          </li>
          <li>
            <Link href={`/llc-cost-by-state/${prevState.slug}`} className="text-[#1769AA] hover:underline">
              ← Previous state: {prevState.state}
            </Link>
          </li>
          <li>
            <Link href={`/llc-cost-by-state/${nextState.slug}`} className="text-[#1769AA] hover:underline">
              Next state: {nextState.state} →
            </Link>
          </li>
        </ul>
      </section>

      <p className="mt-10 text-xs leading-relaxed text-slate-500">
        Educational information only. Not legal, tax, or financial advice. State fees and rules change; confirm every figure on the official {s.sourceName} website before filing or making decisions. This site is not affiliated with any government agency.
      </p>
    </div>
  );
}
