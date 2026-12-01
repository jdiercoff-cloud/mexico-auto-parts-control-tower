/**
 * Country Risk data for the Mexico automotive supply chain scenario.
 *
 * Risk levels, likelihood, and impact are illustrative project assessments.
 * They are not live intelligence, verified incident data, or external ratings.
 */

export type RiskLevel = "High" | "Medium" | "Low";
export type RiskLikelihood = "High" | "Moderate" | "Low";
export type RiskImpact = "High" | "Medium" | "Low";

export interface SupplyChainRisk {
  id: string;
  title: string;
  category: string;
  riskLevel: RiskLevel;
  likelihood: RiskLikelihood;
  impact: RiskImpact;
  description: string;
  potentialImpact: string;
  mitigation: string;
}

export const countryRisks: SupplyChainRisk[] = [
  {
    id: "highway-57-security",
    title: "Highway 57 cargo theft and transportation security",
    category: "Transportation security",
    riskLevel: "High",
    likelihood: "Moderate",
    impact: "High",
    description:
      "Illustrative exposure for freight moving on the planned Highway 57 corridor. No cargo-theft incident or live security data is supplied.",
    potentialImpact:
      "A security event could interrupt the planned 3–5 day transit, delay the Laredo delivery, and create documentation rework.",
    mitigation:
      "Review carrier security controls, route procedures, and escalation contacts before dispatch. Validate with current operational intelligence.",
  },
  {
    id: "border-delays",
    title: "Nuevo Laredo and Laredo border delays",
    category: "Border operations",
    riskLevel: "Medium",
    likelihood: "Moderate",
    impact: "Medium",
    description:
      "Illustrative dwell risk at the named Mexico-to-U.S. crossing. No queue time, wait time, or customs release data is provided.",
    potentialImpact:
      "Additional dwell could extend transit beyond the planning estimate and affect delivery certainty at DAP Laredo.",
    mitigation:
      "Confirm broker readiness, document completeness, and crossing procedures before shipment release.",
  },
  {
    id: "supplier-disruption",
    title: "Supplier disruption",
    category: "Sourcing continuity",
    riskLevel: "Medium",
    likelihood: "Low",
    impact: "High",
    description:
      "The scenario names one primary supplier and one backup. Backup activation criteria and capacity evidence were not supplied.",
    potentialImpact:
      "A primary-source disruption could pause the 25,000-unit flow until a verified contingency path is activated.",
    mitigation:
      "Document backup activation steps, confirm capability evidence, and validate lead time before relying on the alternate source.",
  },
  {
    id: "severe-weather",
    title: "Severe weather",
    category: "Network disruption",
    riskLevel: "Low",
    likelihood: "Low",
    impact: "Medium",
    description:
      "Illustrative weather exposure for a Mexico-to-Texas truck corridor. No forecast or historical weather event is supplied.",
    potentialImpact:
      "Road closures or slower transit could affect the planned delivery window.",
    mitigation:
      "Monitor verified weather and road-condition sources near dispatch and define rerouting escalation criteria.",
  },
  {
    id: "usmca-compliance",
    title: "USMCA and customs compliance",
    category: "Trade compliance",
    riskLevel: "Medium",
    likelihood: "Low",
    impact: "High",
    description:
      "The working HTSUS classification is supplied, but origin evidence and USMCA eligibility are not verified.",
    potentialImpact:
      "Unsupported preference claims or incomplete records could create customs exposure and delay entry.",
    mitigation:
      "Complete origin verification and documentation review before making any claim. Do not assume eligibility.",
  },
];

export const riskExecutiveSummary = {
  title: "Executive summary",
  scope: "Mexico automotive supply chain for brake-hose fittings",
  basis:
    "Illustrative project assessment based only on supplied scenario facts and open information gaps.",
  headline:
    "Transportation security and trade documentation require the most immediate analyst review.",
  keyMessages: [
    "Five risks are assessed qualitatively. No numeric score or verified rating is used.",
    "Highway 57 transportation security is shown as the highest illustrative priority because impact is high and controls are not yet verified.",
    "Border, sourcing, and compliance risks remain open until documentation and contingency plans are confirmed.",
    "This page does not use live intelligence, incident reports, weather feeds, or external risk ratings.",
  ],
};

export const riskMatrixAxes = {
  likelihoods: ["High", "Moderate", "Low"] as RiskLikelihood[],
  impacts: ["Low", "Medium", "High"] as RiskImpact[],
};

export const riskLegend: Array<{
  level: RiskLevel;
  description: string;
}> = [
  {
    level: "High",
    description: "Illustrative high priority; require early review.",
  },
  {
    level: "Medium",
    description: "Illustrative medium priority; monitor and verify.",
  },
  {
    level: "Low",
    description: "Illustrative lower priority; keep under review.",
  },
];
