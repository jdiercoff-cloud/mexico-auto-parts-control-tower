/**
 * Centralized Risk Indicator data for the Mexico Automotive Supply Chain Control Tower.
 *
 * DATA STATUS DEFINITIONS (used on every indicator):
 * - LIVE DATA: Value retrieved from an actual external source. Shows source and retrieval timestamp.
 * - PROJECT-DERIVED DATA: Value calculated from this project's own shipment/supplier scenario data. Calculation explained.
 * - SCENARIO ASSUMPTION: Illustrative value created for the academic project. Clearly labeled as simulated.
 *
 * THRESHOLD POLICY:
 * Where authoritative numeric thresholds do not exist for this specific operation, thresholds are
 * PROJECT-DEFINED OPERATING THRESHOLDS (labeled per indicator). They are planning assumptions for
 * this academic scenario and are NOT official government or agency standards.
 */

export type IndicatorStatus = "normal" | "warning" | "critical";
export type IndicatorClassification = "LEADING" | "LAGGING";
export type UpdateFrequency = "Real-time" | "Daily" | "Weekly" | "Monthly" | "Quarterly";
export type DataStatus = "LIVE DATA" | "PROJECT-DERIVED DATA" | "SCENARIO ASSUMPTION";

export type IndicatorCategory =
  | "Security & Route"
  | "Weather & Disruption"
  | "Border & Customs"
  | "Financial"
  | "Supplier Performance"
  | "Compliance & Trade";

export interface ThresholdDef {
  label: "NORMAL" | "WARNING" | "CRITICAL";
  /** Numeric cutoff expression shown to the user (includes unit). */
  cutoff: string;
  /** Numeric value used for evaluation (comparable in the indicator's unit). */
  min?: number;
  max?: number;
  meaning: string;
}

export interface ResponseProtocol {
  status: "NORMAL" | "WARNING" | "CRITICAL";
  notify: string;
  investigate: string;
  action: string;
  responseTime: string;
}

export interface RiskIndicator {
  id: string;
  name: string;
  category: IndicatorCategory;
  /** Which part of this specific supply chain the indicator protects. */
  supplyChainLink: string;
  classification: IndicatorClassification;
  rationale: string; // why leading/lagging
  source: {
    name: string;
    organization: string;
    url: string;
    accessHow: string; // how the source provides the information
    publicationFrequency: string; // actual source publication/update frequency
  };
  dashboardRefreshFrequency: UpdateFrequency;
  unit: string;
  currentValue: number | null;
  currentValueDisplay: string;
  dataStatus: DataStatus;
  dataStatusNote: string;
  lastUpdated: string; // ISO date or descriptive
  thresholds: {
    normal: ThresholdDef;
    warning: ThresholdDef;
    critical: ThresholdDef;
    basis: string; // explains how thresholds were determined
  };
  responseProtocol: {
    normal: ResponseProtocol;
    warning: ResponseProtocol;
    critical: ResponseProtocol;
  };
  /** Optional historical points for trend chart (oldest -> newest). Null when unavailable. */
  history?: { label: string; value: number }[];
  trendDirection?: "up" | "down" | "flat" | "na";
  trendNote?: string;
}

/** Evaluates status from numeric value using threshold rules. */
export function evaluateIndicatorStatus(indicator: RiskIndicator): IndicatorStatus {
  const v = indicator.currentValue;
  if (v === null) return "warning"; // unavailable data treated as needs attention
  const { normal, warning, critical } = indicator.thresholds;
  const inRange = (t: ThresholdDef) => {
    const minOk = t.min === undefined || v >= t.min;
    const maxOk = t.max === undefined || v <= t.max;
    return minOk && maxOk;
  };
  // Check most specific (normal) first, then warning, then critical.
  if (inRange(normal)) return "normal";
  if (inRange(warning)) return "warning";
  if (inRange(critical)) return "critical";
  // Fallback for values outside all explicit ranges.
  if (normal.max !== undefined && v > normal.max) {
    if (warning.max !== undefined && v <= warning.max) return "warning";
    return "critical";
  }
  if (normal.min !== undefined && v < normal.min) {
    if (warning.min !== undefined && v >= warning.min) return "warning";
    return "critical";
  }
  return "warning";
}

export const RISK_INDICATORS: RiskIndicator[] = [
  {
    id: "hwy57-security-incidents",
    name: "Highway 57 Cargo-Theft & Road-Security Incident Index (monthly, corridor-relevant states)",
    category: "Security & Route",
    supplyChainLink:
      "Directly affects the planned truck route: Flexitech (San Luis Potosí) → Highway 57 → Nuevo Laredo. A security incident can delay or stop the 25,000-unit brake-hose fitting shipment ($175,000).",
    classification: "LEADING",
    rationale:
      "Rising reported robbery-to-transport/cargo-theft incidents in corridor states signals elevated future disruption risk before this specific shipment is hit.",
    source: {
      name: "Datos Abiertos de Incidencia Delictiva (open crime incidence data) — includes 'Robo a transportista' / transport robbery",
      organization:
        "Secretariado Ejecutivo del Sistema Nacional de Seguridad Pública (SESNSP), Government of Mexico",
      url: "https://www.gob.mx/sesnsp/acciones-y-programas/datos-abiertos-de-incidencia-delictiva",
      accessHow:
        "SESNSP publishes monthly open-data CSV files of reported crime incidence by state, municipality, and crime type on gob.mx. Users download the CSV and filter for transport-robbery categories relevant to corridor states (San Luis Potosí, Querétaro, Nuevo León, Tamaulipas).",
      publicationFrequency: "Monthly (published by SESNSP; typically mid-month for prior month)",
    },
    dashboardRefreshFrequency: "Monthly",
    unit: "incidents/month (corridor states, transport-robbery reports)",
    currentValue: 18,
    currentValueDisplay: "18 incidents/month (illustrative corridor aggregate)",
    dataStatus: "SCENARIO ASSUMPTION",
    dataStatusNote:
      "Illustrative value for the academic scenario. Not a live SESNSP extract. To refresh: download latest SESNSP CSV, filter 'Robo a transportista' for SLP/Querétaro/NL/Tamaulipas, sum monthly count.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≤ 10 incidents/month",
        min: 0,
        max: 10,
        meaning: "Reported corridor transport-robbery volume is within the planning baseline; standard carrier security applies.",
      },
      warning: {
        label: "WARNING",
        cutoff: "11–25 incidents/month",
        min: 11,
        max: 25,
        meaning: "Elevated reported incident volume on/near the corridor; increased probability of delay or security event for the Highway 57 move.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "> 25 incidents/month",
        min: 26,
        meaning: "High incident volume indicating acute corridor risk; shipment exposure is unacceptable without additional controls.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not SESNSP/government standards). Set for this academic scenario using a simple banded scale around an illustrative baseline of ~10/month for the four corridor states; requires calibration with actual SESNSP extracts for operational use.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Logistics Manager (routine weekly review).",
        investigate: "Review monthly SESNSP transport-robbery release for corridor states; confirm carrier GPS/geofence is active.",
        action: "Maintain standard dispatch security checklist and approved-carrier requirement for Highway 57.",
        responseTime: "Within 5 business days of monthly SESNSP release.",
      },
      warning: {
        status: "WARNING",
        notify: "Logistics Manager and Supply Chain Analyst within 4 hours of threshold breach detection.",
        investigate: "Identify incident concentration by state/segment; confirm carrier status, convoy/escort options, and departure window; check latest road-security bulletins.",
        action: "Restrict departures to daylight windows, require check-in cadence every 2 hours, pre-brief driver on secure stops; prepare alternate departure slot.",
        responseTime: "Acknowledgement within 4 hours; mitigation plan within 24 hours.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Logistics Manager, Procurement Manager, and Supply Chain Analyst within 1 hour.",
        investigate: "Confirm shipment location/exposure; assess whether to hold, reroute, or escort the load; contact carrier and insurer.",
        action: "Hold non-critical dispatch, activate vetted secure-carrier/escort option or alternate routing plan, notify customer of potential delay, escalate to management.",
        responseTime: "Immediate hold decision within 1 hour; contingency activated same day.",
      },
    },
    history: [
      { label: "Jul", value: 9 },
      { label: "Aug", value: 11 },
      { label: "Sep", value: 14 },
      { label: "Oct", value: 12 },
      { label: "Nov", value: 16 },
      { label: "Dec", value: 18 },
    ],
    trendDirection: "up",
    trendNote: "Illustrative 6-month scenario trend (rising).",
  },
  {
    id: "route-weather-disruption",
    name: "Route Weather Disruption Risk Score (SLP–Nuevo Laredo corridor)",
    category: "Weather & Disruption",
    supplyChainLink:
      "Weather along San Luis Potosí → Highway 57 → Nuevo Laredo can slow or close the truck route, threatening the 3–5 day transit estimate for the DAP Laredo delivery.",
    classification: "LEADING",
    rationale:
      "Forecast severe-weather alerts predict future route disruption before the truck departs or before conditions deteriorate en route.",
    source: {
      name: "Pronósticos y Avisos Meteorológicos (forecasts and weather warnings)",
      organization:
        "Servicio Meteorológico Nacional (SMN), CONAGUA — Government of Mexico",
      url: "https://smn.conagua.gob.mx/es/",
      accessHow:
        "SMN publishes daily forecasts, watches, and warnings (avisos) by region/state on its web portal and data products. Operations checks the SLP, Querétaro, Nuevo León, and Tamaulipas forecasts/avisos for heavy rain, flooding, frost, or wind affecting Highway 57.",
      publicationFrequency: "Daily (forecasts/warnings updated at least daily; warnings issued as conditions warrant)",
    },
    dashboardRefreshFrequency: "Daily",
    unit: "risk score (0–10, project-defined)",
    currentValue: 3,
    currentValueDisplay: "3 / 10 (illustrative)",
    dataStatus: "SCENARIO ASSUMPTION",
    dataStatusNote:
      "Illustrative score for the academic scenario. Not a live SMN feed. Score would be assigned by Supply Chain Analyst after reviewing SMN avisos for corridor states (0=no alert, 10=severe closure-level event).",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "0–3 / 10",
        min: 0,
        max: 3,
        meaning: "No active severe-weather warning affecting Highway 57 corridor; transit expected within plan.",
      },
      warning: {
        label: "WARNING",
        cutoff: "4–6 / 10",
        min: 4,
        max: 6,
        meaning: "Weather watch/adverse conditions possible (heavy rain, wind, localized flooding) that may slow transit.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "7–10 / 10",
        min: 7,
        max: 10,
        meaning: "Severe warning or road-impacting event (flooding, closure, extreme conditions) likely to disrupt the corridor.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLD (not an SMN scale). Maps SMN warning severity to a 0–10 planning score for consistent dashboard use; calibrate against actual SMN avisos.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Logistics Manager (daily route check).",
        investigate: "Review SMN forecast/avisos for SLP, NL, Tamaulipas before dispatch.",
        action: "Dispatch on planned schedule; keep standard transit monitoring.",
        responseTime: "Daily review before dispatch cut-off.",
      },
      warning: {
        status: "WARNING",
        notify: "Logistics Manager and carrier dispatcher within 4 hours of advisory.",
        investigate: "Confirm affected Highway 57 segments, expected duration, and safe parking/holding points; check CAPUFE/road authority notices.",
        action: "Adjust departure time to avoid peak weather window; brief driver on alternate stops; add buffer to 3–5 day ETA.",
        responseTime: "Within 4 hours of weather advisory; pre-dispatch decision same day.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Logistics Manager, Procurement Manager, and customer contact within 1 hour.",
        investigate: "Confirm road closures/flooding on Highway 57 and at Nuevo Laredo approach; verify shipment position if in-transit.",
        action: "Hold dispatch or instruct driver to safe hold point; activate reroute/contingency plan; issue delay notice and revised ETA.",
        responseTime: "Within 1 hour of severe warning; hold/redirect decision immediate.",
      },
    },
    history: [
      { label: "Mon", value: 2 },
      { label: "Tue", value: 2 },
      { label: "Wed", value: 4 },
      { label: "Thu", value: 3 },
      { label: "Fri", value: 3 },
      { label: "Sat", value: 3 },
    ],
    trendDirection: "flat",
    trendNote: "Illustrative 6-day scenario trend.",
  },
  {
    id: "nld-border-wait",
    name: "Nuevo Laredo / Laredo Commercial Truck Border Wait Time (northbound)",
    category: "Border & Customs",
    supplyChainLink:
      "The shipment crosses at Nuevo Laredo → Laredo, Texas (DAP Laredo). Excessive wait time directly extends transit beyond the 3–5 day plan and increases detention cost.",
    classification: "LEADING",
    rationale:
      "Rising border wait time predicts near-term delivery delay and downstream schedule/cost impact before the shipment is delivered late.",
    source: {
      name: "Border Wait Times (BWT) — Laredo Port of Entry (commercial vehicles)",
      organization: "U.S. Customs and Border Protection (CBP), U.S. Department of Homeland Security",
      url: "https://bwt.cbp.gov/",
      accessHow:
        "CBP publishes border wait times by port of entry and lane type (commercial/general/FAST) on the BWT web portal and data feed. Select Port of Laredo (or relevant Laredo bridges) and commercial vehicle lane for current wait estimates.",
      publicationFrequency: "Near real-time (CBP updates BWT estimates frequently; operationally treated as hourly).",
    },
    dashboardRefreshFrequency: "Daily",
    unit: "minutes",
    currentValue: 75,
    currentValueDisplay: "75 minutes (illustrative)",
    dataStatus: "SCENARIO ASSUMPTION",
    dataStatusNote:
      "Illustrative snapshot value for the academic scenario. Not a live CBP BWT pull. For a live value, query https://bwt.cbp.gov/ for Laredo commercial lanes at time of dispatch.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≤ 60 minutes",
        min: 0,
        max: 60,
        meaning: "Commercial crossing wait is within planned buffer; DAP Laredo schedule remains on track.",
      },
      warning: {
        label: "WARNING",
        cutoff: "61–120 minutes",
        min: 61,
        max: 120,
        meaning: "Elevated wait may consume transit buffer and risk same-day delivery/appointment miss.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "> 120 minutes",
        min: 121,
        meaning: "Severe congestion likely to cause missed delivery window, detention exposure, and transit-plan breach.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not CBP standards). Based on the scenario's 3–5 day truck transit plan and a 1-hour border buffer assumption; calibrate with observed Laredo commercial-lane history.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Logistics Manager (daily monitoring).",
        investigate: "Check CBP BWT for Laredo commercial lanes before truck reaches Nuevo Laredo.",
        action: "Proceed to planned crossing; confirm broker/entry packet is pre-filed.",
        responseTime: "Daily check; pre-arrival check 2 hours before border ETA.",
      },
      warning: {
        status: "WARNING",
        notify: "Logistics Manager and customs broker within 4 hours.",
        investigate: "Confirm which Laredo bridge/lane is affected; verify shipment documents are complete; assess appointment impact.",
        action: "Consider alternate Laredo-area crossing lane/bridge if available, adjust delivery appointment, notify receiving contact of potential slip.",
        responseTime: "Within 4 hours; re-route/lane decision before arrival at queue.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Logistics Manager, Procurement Manager, and Finance Manager within 1 hour.",
        investigate: "Confirm queue cause (system outage, inspection surge, closure); quantify detention/delay cost exposure for $175,000 shipment.",
        action: "Hold at secure yard if safe/feasible, reschedule receiving appointment, activate contingency delivery window, escalate to broker for expedited resolution options.",
        responseTime: "Within 1 hour; escalation and customer notice same day.",
      },
    },
    history: [
      { label: "Wk-5", value: 45 },
      { label: "Wk-4", value: 55 },
      { label: "Wk-3", value: 70 },
      { label: "Wk-2", value: 95 },
      { label: "Wk-1", value: 80 },
      { label: "Now", value: 75 },
    ],
    trendDirection: "down",
    trendNote: "Illustrative weekly scenario trend (easing from prior spike).",
  },
  {
    id: "border-wait-trend",
    name: "Laredo Border Wait Time 7-Day Trend (commercial, week-over-week change)",
    category: "Border & Customs",
    supplyChainLink:
      "Trend signals whether Nuevo Laredo/Laredo crossing conditions are deteriorating before the next shipment departs San Luis Potosí.",
    classification: "LEADING",
    rationale:
      "A rising week-over-week trend predicts worsening crossing conditions for upcoming shipments, enabling pre-departure planning.",
    source: {
      name: "Border Wait Times (BWT) historical/advisory observations — Laredo commercial lanes",
      organization: "U.S. Customs and Border Protection (CBP), U.S. Department of Homeland Security",
      url: "https://bwt.cbp.gov/",
      accessHow:
        "CBP provides current BWT by port/lane at bwt.cbp.gov. The 7-day trend is calculated by the project team by comparing average observed daily wait times over the current 7-day window to the prior 7-day window (project-derived calculation using CBP observations).",
      publicationFrequency: "Source observations near real-time (CBP); trend calculated Daily by project.",
    },
    dashboardRefreshFrequency: "Daily",
    unit: "% change (7-day avg vs prior 7-day avg)",
    currentValue: 12,
    currentValueDisplay: "+12% WoW (illustrative)",
    dataStatus: "SCENARIO ASSUMPTION",
    dataStatusNote:
      "Illustrative project-derived calculation for the academic scenario. Not computed from live CBP data. Formula: ((current 7-day avg − prior 7-day avg) / prior 7-day avg) × 100.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≤ +10% WoW",
        min: -999,
        max: 10,
        meaning: "Crossing conditions stable or improving; no trend-driven schedule adjustment needed.",
      },
      warning: {
        label: "WARNING",
        cutoff: "+11% to +25% WoW",
        min: 11,
        max: 25,
        meaning: "Wait times are rising; upcoming shipments may face longer queues than planned.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "> +25% WoW",
        min: 26,
        meaning: "Rapid deterioration in border throughput; high risk of transit-plan breach for next departures.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLD (not CBP standard). Percentage bands chosen to flag material week-over-week deterioration relative to a 60-minute normal baseline.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Supply Chain Analyst (daily dashboard review).",
        investigate: "Log daily BWT observation and confirm trend calculation.",
        action: "No change; keep standard dispatch timing.",
        responseTime: "Daily review.",
      },
      warning: {
        status: "WARNING",
        notify: "Logistics Manager within 4 hours of trend breach.",
        investigate: "Identify cause (volume surge, inspection campaign, holiday, system issue); review next 3 planned departures.",
        action: "Add border buffer to transit plan, pre-file customs documents earlier, consider off-peak crossing windows.",
        responseTime: "Within 4 hours; dispatch guidance updated same day.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Logistics Manager and Procurement Manager within 1 hour.",
        investigate: "Assess whether disruption is systemic; confirm carrier capacity for rescheduled crossings; quantify impact on DAP Laredo commitments.",
        action: "Shift departure windows, secure alternate appointment slots, activate customer notification and contingency inventory plan.",
        responseTime: "Within 1 hour; updated shipment plan within same business day.",
      },
    },
    history: [
      { label: "Wk-5", value: -5 },
      { label: "Wk-4", value: 2 },
      { label: "Wk-3", value: 8 },
      { label: "Wk-2", value: 28 },
      { label: "Wk-1", value: 18 },
      { label: "Now", value: 12 },
    ],
    trendDirection: "down",
    trendNote: "Illustrative WoW % change trend (recovering after spike).",
  },
  {
    id: "mxn-usd-volatility",
    name: "MXN/USD Exchange Rate 30-Day Volatility (annualized proxy)",
    category: "Financial",
    supplyChainLink:
      "Brake-hose fittings are priced in USD context ($7.00/unit, $175,000 merchandise) but sourced in Mexico; MXN/USD swings affect supplier cost pressure, repricing risk, and landed-cost assumptions.",
    classification: "LEADING",
    rationale:
      "Rising FX volatility signals future cost/price instability before it hits invoiced landed cost or triggers supplier repricing.",
    source: {
      name: "DEXMXUS — Mexico / U.S. Foreign Exchange Rate (MXN per USD)",
      organization: "Federal Reserve Bank of St. Louis (FRED), source data from Board of Governors of the Federal Reserve System",
      url: "https://fred.stlouisfed.org/series/DEXMXUS",
      accessHow:
        "FRED publishes daily DEXMXUS values (business days) via web chart, CSV download, and API. Volatility is calculated by the project team as the 30-day standard deviation of daily % changes, annualized (×√252) — a project-derived calculation using FRED data.",
      publicationFrequency: "Daily (business days), with FRED publication lag of ~1 business day.",
    },
    dashboardRefreshFrequency: "Daily",
    unit: "% annualized volatility",
    currentValue: 8.5,
    currentValueDisplay: "8.5% (illustrative)",
    dataStatus: "SCENARIO ASSUMPTION",
    dataStatusNote:
      "Illustrative value for the academic scenario. Not a live FRED calculation. Formula: stdev(daily ln returns, 30 days) × sqrt(252) × 100, using DEXMXUS closes.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≤ 10% annualized",
        min: 0,
        max: 10,
        meaning: "FX movement is within normal planning band; no repricing action needed.",
      },
      warning: {
        label: "WARNING",
        cutoff: "> 10% to 18% annualized",
        min: 10.01,
        max: 18,
        meaning: "Elevated volatility; landed-cost variance and supplier margin pressure are increasing.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "> 18% annualized",
        min: 18.01,
        meaning: "High volatility; material risk to budget assumptions and potential supplier price-change requests.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not FRED/Federal Reserve standards). Bands set for SME import planning: ≤10% typical calm EM FX, 10–18% elevated, >18% stress; review quarterly.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Finance Manager (weekly review).",
        investigate: "Review weekly DEXMXUS close and 30-day volatility calculation.",
        action: "Maintain current pricing assumptions in landed-cost model; no hedge action.",
        responseTime: "Weekly review.",
      },
      warning: {
        status: "WARNING",
        notify: "Finance Manager and Procurement Manager within 1 business day.",
        investigate: "Quantify USD/MXN exposure on open POs ($175,000 shipment value basis); check supplier contract currency terms.",
        action: "Refresh landed-cost scenario, confirm FX assumption with finance, consider forward cover or price-hold clause for next PO.",
        responseTime: "Within 1 business day; cost impact summary within 3 business days.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Finance Manager, Procurement Manager, and Supply Chain Analyst within 4 hours.",
        investigate: "Run landed-cost sensitivity (+/- 5%, 10% MXN move); confirm supplier ability/willingness to honor pricing; review payment timing.",
        action: "Escalate for hedging decision, accelerate or delay invoicing per treasury guidance, renegotiate/reconfirm PO pricing, update Executive Overview risk note.",
        responseTime: "Within 4 hours; executive decision same business day.",
      },
    },
    history: [
      { label: "Jul", value: 7.2 },
      { label: "Aug", value: 7.8 },
      { label: "Sep", value: 9.1 },
      { label: "Oct", value: 8.9 },
      { label: "Nov", value: 8.2 },
      { label: "Dec", value: 8.5 },
    ],
    trendDirection: "flat",
    trendNote: "Illustrative 6-month scenario trend.",
  },
  {
    id: "supplier-otd",
    name: "Supplier On-Time Delivery Rate (Flexitech, rolling 90 days)",
    category: "Supplier Performance",
    supplyChainLink:
      "Flexitech Automotive Mexico (San Luis Potosí) is the primary supplier for the 25,000-unit brake-hose fitting order. Late delivery breaks the DAP Laredo plan.",
    classification: "LAGGING",
    rationale:
      "OTD measures delivery outcomes that have already occurred; it confirms past performance but does not predict a specific future failure by itself.",
    source: {
      name: "Supplier scorecard / receiving-log performance record (OTD %)",
      organization: "Flexitech Automotive Mexico (supplier) + buyer receiving records (project-controlled documentation)",
      url: "https://www.flexitechgroup.com/",
      accessHow:
        "OTD is calculated from the buyer's receiving log and supplier scorecard: (on-time deliveries / total deliveries in rolling 90 days) × 100. Flexitech corporate site provides supplier identity; operational performance comes from project purchasing/receiving records.",
      publicationFrequency: "Monthly scorecard cycle (buyer-calculated; reviewed monthly).",
    },
    dashboardRefreshFrequency: "Monthly",
    unit: "% on-time (rolling 90 days)",
    currentValue: 94,
    currentValueDisplay: "94% (illustrative)",
    dataStatus: "PROJECT-DERIVED DATA",
    dataStatusNote:
      "Project-derived illustrative value for the academic scenario (not a real Flexitech scorecard). Calculation: on-time deliveries ÷ total deliveries in last 90 days × 100. Replace with actual receiving-log data.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≥ 95%",
        min: 95,
        max: 100,
        meaning: "Supplier meets delivery commitment; no escalation required.",
      },
      warning: {
        label: "WARNING",
        cutoff: "90–94.9%",
        min: 90,
        max: 94.9,
        meaning: "Delivery reliability slipping; risk of missed DAP Laredo window increasing.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "< 90%",
        min: 0,
        max: 89.99,
        meaning: "Unreliable delivery performance; primary supplier cannot be trusted for planned shipment without corrective action.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not Flexitech or industry-mandated standard). Common automotive supplier-scorecard bands used for academic scenario; adjust to contract SLA.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Procurement Manager (monthly scorecard review).",
        investigate: "Review on-time receipts and any late-delivery reasons.",
        action: "Continue standard ordering cadence; record scorecard.",
        responseTime: "Monthly review cycle.",
      },
      warning: {
        status: "WARNING",
        notify: "Procurement Manager and Supplier Quality Manager within 1 business day of scorecard.",
        investigate: "Obtain root-cause for late shipments; confirm current PO status and production capacity at Flexitech.",
        action: "Issue supplier corrective-action request (SCAR), increase safety stock/lead-time buffer, confirm backup Okawa readiness.",
        responseTime: "Within 1 business day; corrective plan due from supplier in 5 business days.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Procurement Manager, Logistics Manager, and Supplier Quality Manager within 4 hours.",
        investigate: "Assess open-order exposure ($175,000 order), confirm alternate capacity at Okawa Mexicana (Irapuato), review contract remedies.",
        action: "Trigger backup-supplier qualification/activation plan, expedite critical orders, place supplier on probation, escalate to management.",
        responseTime: "Within 4 hours; contingency sourcing decision within 2 business days.",
      },
    },
    history: [
      { label: "Jul", value: 98 },
      { label: "Aug", value: 97 },
      { label: "Sep", value: 96 },
      { label: "Oct", value: 95 },
      { label: "Nov", value: 94 },
      { label: "Dec", value: 94 },
    ],
    trendDirection: "down",
    trendNote: "Illustrative 6-month scenario trend (declining).",
  },
  {
    id: "supplier-defect-rate",
    name: "Supplier Quality Defect Rate (Flexitech, incoming inspection, rolling 90 days)",
    category: "Supplier Performance",
    supplyChainLink:
      "Flexitech Automotive Mexico supplies the brake-hose fittings (automotive safety-critical component). Defects in the 25,000-unit lot create rework, line-stop risk, and warranty exposure for the US buyer.",
    classification: "LAGGING",
    rationale:
      "Defect rate measures quality failures found after production/receipt; it is an outcome of past manufacturing performance.",
    source: {
      name: "Incoming inspection & supplier quality scorecard (defects per lot)",
      organization: "Buyer Supplier Quality function / receiving inspection records (project-controlled); supplier context: Flexitech Automotive Mexico",
      url: "https://www.flexitechgroup.com/",
      accessHow:
        "Calculated from incoming inspection records: (defective units found / total units inspected in rolling 90 days) × 100. Flexitech corporate site provides supplier identity; defect data comes from project-controlled incoming QC logs and supplier scorecards.",
      publicationFrequency: "Per receipt / monthly scorecard roll-up",
    },
    dashboardRefreshFrequency: "Monthly",
    unit: "% defective units (rolling 90 days)",
    currentValue: 1.8,
    currentValueDisplay: "1.8% (illustrative)",
    dataStatus: "PROJECT-DERIVED DATA",
    dataStatusNote:
      "Project-derived illustrative value for the academic scenario (not a real inspection record). Calculation: defective units ÷ inspected units × 100 over rolling 90 days. Replace with actual QC data.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≤ 1.0%",
        min: 0,
        max: 1.0,
        meaning: "Quality within acceptable incoming limit; lot acceptance proceeds normally.",
      },
      warning: {
        label: "WARNING",
        cutoff: "> 1.0% to 2.5%",
        min: 1.01,
        max: 2.5,
        meaning: "Elevated defect rate; risk of sort/rework, schedule slip, or containment action.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "> 2.5%",
        min: 2.51,
        meaning: "Unacceptable quality level for a safety-relevant component; lot may require hold/quarantine and 100% inspection.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not Flexitech contractual AQL). Conservative bands set for an automotive brake-hose fitting (safety-relevant) in this academic scenario; confirm against actual supplier PPAP/contract AQL.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Supplier Quality Manager (monthly review).",
        investigate: "Review incoming inspection results and defect Pareto.",
        action: "Accept lots per standard sampling plan; log scorecard.",
        responseTime: "Monthly review cycle.",
      },
      warning: {
        status: "WARNING",
        notify: "Supplier Quality Manager and Procurement Manager within 1 business day.",
        investigate: "Identify defect modes, confirm containment at Flexitech, check affected lot traceability for the 25,000-unit order.",
        action: "Issue SCAR, require 8D/root-cause within 10 business days, increase incoming inspection sampling, segregate suspect stock.",
        responseTime: "Within 1 business day; containment same day for affected lots.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Supplier Quality Manager, Procurement Manager, and Logistics Manager within 4 hours.",
        investigate: "Quarantine affected inventory; determine if shipped units are impacted; verify backup supplier (Okawa) capability for conforming parts.",
        action: "Stop-use/hold shipment, initiate 100% sort or return, activate backup sourcing plan, notify receiving plant/customer quality.",
        responseTime: "Immediate hold within 4 hours; disposition decision within 24 hours.",
      },
    },
    history: [
      { label: "Jul", value: 0.6 },
      { label: "Aug", value: 0.9 },
      { label: "Sep", value: 1.1 },
      { label: "Oct", value: 1.4 },
      { label: "Nov", value: 1.6 },
      { label: "Dec", value: 1.8 },
    ],
    trendDirection: "up",
    trendNote: "Illustrative 6-month scenario trend (worsening).",
  },
  {
    id: "supplier-inventory-coverage",
    name: "Flexitech Finished-Goods Inventory Coverage (days of supply on hand)",
    category: "Supplier Performance",
    supplyChainLink:
      "Flexitech&apos;s on-hand coverage for brake-hose fittings indicates ability to fill the 25,000-unit order without delay. Low coverage predicts a stockout before the next shipment can be dispatched to Laredo.",
    classification: "LEADING",
    rationale:
      "Low days-of-supply is a forward-looking warning that the supplier may miss future orders before a late shipment actually occurs.",
    source: {
      name: "Supplier inventory / capacity confirmation (days of supply)",
      organization: "Flexitech Automotive Mexico (supplier-provided planning data) — tracked by buyer Procurement",
      url: "https://www.flexitechgroup.com/",
      accessHow:
        "Buyer requests weekly/monthly inventory snapshot from Flexitech (finished-goods units on hand for the brake-hose fitting SKU) and divides by average daily demand to calculate days of supply. Not a public data feed.",
      publicationFrequency: "Weekly supplier confirmation (operational) / monthly review",
    },
    dashboardRefreshFrequency: "Weekly",
    unit: "days of supply",
    currentValue: 12,
    currentValueDisplay: "12 days (illustrative)",
    dataStatus: "SCENARIO ASSUMPTION",
    dataStatusNote:
      "Illustrative value for the academic scenario. Not a real Flexitech inventory report. Calculation: finished-goods units on hand ÷ average daily demand.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≥ 14 days of supply",
        min: 14,
        meaning: "Coverage exceeds the 3–5 day transit plus planning buffer; order fulfillment risk low.",
      },
      warning: {
        label: "WARNING",
        cutoff: "7–13 days of supply",
        min: 7,
        max: 13,
        meaning: "Coverage tightening; a demand spike or production slip could delay the 25,000-unit shipment.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "< 7 days of supply",
        min: 0,
        max: 6.99,
        meaning: "Insufficient coverage relative to transit + replenishment lead time; stockout/delay risk is high.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not a Flexitech standard). Set against the scenario's 3–5 day transit and a 2-week planning buffer; adjust to real demand and lead time.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Procurement Manager (weekly check).",
        investigate: "Confirm weekly inventory snapshot from Flexitech and open PO coverage.",
        action: "Maintain standard reorder plan.",
        responseTime: "Weekly review.",
      },
      warning: {
        status: "WARNING",
        notify: "Procurement Manager and Supply Chain Analyst within 1 business day.",
        investigate: "Confirm production schedule, raw-material constraints, and next replenishment date; validate Okawa Mexicana backup capacity.",
        action: "Pull in replenishment order if possible, freeze non-critical allocations, pre-alert backup supplier.",
        responseTime: "Within 1 business day; recovery plan within 3 business days.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Procurement Manager, Logistics Manager, and Supplier Quality Manager within 4 hours.",
        investigate: "Confirm available-to-promise quantity for the 25,000-unit order; assess Okawa lead time and qualification status.",
        action: "Activate backup supplier (Okawa Mexicana, Irapuato), split order if needed, expedite production/transport, notify customer of risk.",
        responseTime: "Within 4 hours; alternate supply decision same business day.",
      },
    },
    history: [
      { label: "Wk-5", value: 20 },
      { label: "Wk-4", value: 18 },
      { label: "Wk-3", value: 16 },
      { label: "Wk-2", value: 14 },
      { label: "Wk-1", value: 13 },
      { label: "Now", value: 12 },
    ],
    trendDirection: "down",
    trendNote: "Illustrative 6-week scenario trend (declining coverage).",
  },
  {
    id: "usmca-doc-readiness",
    name: "USMCA / Trade Documentation Readiness Score (per-shipment checklist)",
    category: "Compliance & Trade",
    supplyChainLink:
      "The $175,000 brake-hose fitting shipment (HTSUS 8708.30.5090, DAP Laredo) requires complete origin/supporting documents to avoid customs delay or denial of USMCA preference claim.",
    classification: "LEADING",
    rationale:
      "Missing documentation is detected before border filing/arrival and predicts clearance delay or duty exposure if not corrected.",
    source: {
      name: "USMCA (T-MEC/CUSMA) certification of origin & automotive rules-of-origin guidance",
      organization: "U.S. Customs and Border Protection (CBP) — USMCA program guidance; U.S. Trade Representative (USTR)",
      url: "https://www.cbp.gov/trade/priority-issues/trade-agreements/free-trade-agreements/usmca",
      accessHow:
        "CBP publishes USMCA implementation guidance, certification-of-origin minimum data elements, and automotive rules on cbp.gov. The project team uses a checklist derived from CBP's published minimum data elements to score document readiness before shipment.",
      publicationFrequency: "As updated by CBP/USTR (policy/guidance updates irregular); checklist reviewed per shipment.",
    },
    dashboardRefreshFrequency: "Weekly",
    unit: "% checklist complete",
    currentValue: 70,
    currentValueDisplay: "70% complete (illustrative)",
    dataStatus: "PROJECT-DERIVED DATA",
    dataStatusNote:
      "Project-derived illustrative value for the academic scenario. Calculation: (completed required documents ÷ total required documents) × 100. Checklist items based on CBP USMCA minimum data elements (certification of origin, commercial invoice, bill of lading, origin evidence, HTSUS support). Not a CBP determination.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≥ 95% complete",
        min: 95,
        max: 100,
        meaning: "All critical documents ready; shipment can be filed/cleared with low documentation risk.",
      },
      warning: {
        label: "WARNING",
        cutoff: "80–94% complete",
        min: 80,
        max: 94.99,
        meaning: "Some required items missing; filing may be delayed or claim may be unsupported.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "< 80% complete",
        min: 0,
        max: 79.99,
        meaning: "Material documentation gaps; high risk of border hold, denied preference, or penalty exposure.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not a CBP standard). Based on completeness of a per-shipment checklist derived from CBP USMCA minimum data elements; 100% required before filing a preferential claim.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Supply Chain Analyst (per-shipment review).",
        investigate: "Verify checklist against CBP USMCA minimum data elements; confirm HTSUS 8708.30.5090 support.",
        action: "Proceed with broker pre-file; retain records per USMCA recordkeeping rules.",
        responseTime: "Before shipment departure / at least 24 hours before border arrival.",
      },
      warning: {
        status: "WARNING",
        notify: "Logistics Manager and customs broker within 1 business day.",
        investigate: "Identify missing documents (origin statement, supplier declaration, invoice fields, BOL); confirm who owns each gap.",
        action: "Chase missing documents from Flexitech/broker, hold USMCA claim until evidence complete, prepare non-preferential entry fallback.",
        responseTime: "Within 1 business day; gaps closed before border arrival.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Logistics Manager, Procurement Manager, and Finance Manager within 4 hours.",
        investigate: "Determine if shipment can legally cross without preferential claim; quantify duty/tariff exposure on $175,000 value.",
        action: "Hold shipment or file non-preferential entry, do not claim USMCA without support, escalate to broker/legal for corrective action.",
        responseTime: "Within 4 hours; filing decision before dispatch/crossing.",
      },
    },
    history: [
      { label: "Wk-5", value: 40 },
      { label: "Wk-4", value: 55 },
      { label: "Wk-3", value: 60 },
      { label: "Wk-2", value: 65 },
      { label: "Wk-1", value: 68 },
      { label: "Now", value: 70 },
    ],
    trendDirection: "up",
    trendNote: "Illustrative 6-week scenario trend (improving but below normal).",
  },
  {
    id: "tariff-regulatory-change",
    name: "U.S. Tariff / Trade-Remedy Change Monitor (HTSUS 8708.30 brake-hose fittings)",
    category: "Compliance & Trade",
    supplyChainLink:
      "HTSUS 8708.30.5090 (brake-hose fittings) is the working classification for the $175,000 shipment. A tariff/trade-remedy change can alter duty cost and compliance obligations at Laredo entry.",
    classification: "LEADING",
    rationale:
      "Published notices/proposals signal future duty or compliance changes before they apply to the next shipment, allowing pre-emptive action.",
    source: {
      name: "Section 301/232/trade-remedy actions & tariff notices; USMCA/HTS updates",
      organization: "Office of the U.S. Trade Representative (USTR) and U.S. Customs and Border Protection (CBP) Trade Remedies",
      url: "https://ustr.gov/issue-areas/enforcement/section-301-investigations",
      accessHow:
        "USTR publishes Section 301 actions, Federal Register notices, and modification lists on ustr.gov; CBP publishes trade-remedy guidance and CSMS messages at cbp.gov/trade/programs-administration/trade-remedies. Analyst monitors both for HTSUS 8708.30/automotive parts actions.",
      publicationFrequency: "As published (event-driven; Federal Register notices can appear any business day)",
    },
    dashboardRefreshFrequency: "Weekly",
    unit: "active relevant changes (count in last 30 days)",
    currentValue: 1,
    currentValueDisplay: "1 relevant notice (illustrative)",
    dataStatus: "SCENARIO ASSUMPTION",
    dataStatusNote:
      "Illustrative value for the academic scenario. Not a live USTR/CBP feed. Count represents relevant tariff/trade-remedy notices affecting HTSUS 8708.30 or Mexico automotive parts in the last 30 days, as assessed by analyst.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "0 active relevant changes",
        min: 0,
        max: 0,
        meaning: "No new relevant tariff/trade-remedy action affecting HTSUS 8708.30; current assumptions hold (still unconfirmed).",
      },
      warning: {
        label: "WARNING",
        cutoff: "1–2 active relevant changes/proposals",
        min: 1,
        max: 2,
        meaning: "A relevant notice/proposal exists; potential duty/compliance change requires review before next entry.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "≥ 3 active relevant changes OR an effective-date action within 7 days",
        min: 3,
        meaning: "Multiple actions or imminent effective change; landed-cost and entry compliance may be materially affected now.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLD (not a USTR/CBP standard). Count-based trigger for analyst escalation; any effective-date action impacting 8708.30 should be treated as critical regardless of count.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Supply Chain Analyst (weekly monitor).",
        investigate: "Review USTR/CBP/CSMS updates for HTSUS 8708.30 and Mexico automotive measures.",
        action: "No change; document weekly 'no relevant change' check.",
        responseTime: "Weekly review.",
      },
      warning: {
        status: "WARNING",
        notify: "Procurement Manager and Finance Manager within 1 business day of notice.",
        investigate: "Read the notice scope, HTS coverage, effective date, and Mexico applicability; confirm with customs broker.",
        action: "Run landed-cost sensitivity for affected duty rate, flag PO pricing risk, update Tariff & Compliance page assumptions.",
        responseTime: "Within 1 business day; broker confirmation within 3 business days.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Procurement Manager, Finance Manager, and Logistics Manager within 4 hours.",
        investigate: "Confirm effective date vs. shipment arrival; determine if entry can be made before effective date; quantify duty delta on $175,000 value.",
        action: "Hold/accelerate shipment timing as lawful, update entry instructions with broker, revise landed-cost estimate, escalate to management for pricing decision.",
        responseTime: "Within 4 hours; action plan same business day.",
      },
    },
    history: [
      { label: "Jul", value: 0 },
      { label: "Aug", value: 0 },
      { label: "Sep", value: 1 },
      { label: "Oct", value: 1 },
      { label: "Nov", value: 0 },
      { label: "Dec", value: 1 },
    ],
    trendDirection: "flat",
    trendNote: "Illustrative 6-month scenario trend (sporadic notices).",
  },
  {
    id: "mx-auto-production-index",
    name: "Mexico Automotive Manufacturing Activity Index (INEGI, monthly)",
    category: "Financial",
    supplyChainLink:
      "Broader Mexican automotive manufacturing activity affects supplier capacity, lead times, and logistics congestion for components such as brake-hose fittings sourced from San Luis Potosí/Guanajuato region.",
    classification: "LEADING",
    rationale:
      "A sharp change in manufacturing activity is a forward-looking signal of capacity pressure or demand shock that can affect future supplier lead times and freight availability.",
    source: {
      name: "Indicador Mensual de la Actividad Industrial (IMAI) — Fabricación de equipo de transporte / automotive-related manufacturing activity",
      organization: "Instituto Nacional de Estadística y Geografía (INEGI), Mexico",
      url: "https://www.inegi.org.mx/programas/imai/2018/",
      accessHow:
        "INEGI publishes monthly IMAI tables/press releases on inegi.org.mx (CSV/Excel downloads). Analysts use the transportation-equipment manufacturing component as a proxy for automotive sector activity affecting the supply base.",
      publicationFrequency: "Monthly (INEGI IMAI release, typically ~40–45 days after reference month)",
    },
    dashboardRefreshFrequency: "Monthly",
    unit: "index (2018=100, IMAI transportation equipment)",
    currentValue: 102.4,
    currentValueDisplay: "102.4 index points (illustrative)",
    dataStatus: "SCENARIO ASSUMPTION",
    dataStatusNote:
      "Illustrative value for the academic scenario. Not a live INEGI extract. For live use, download latest IMAI series for transport-equipment manufacturing from INEGI and record the reference month.",
    lastUpdated: "2026-12-06 (scenario snapshot, reference month illustrative)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "95–110 index points",
        min: 95,
        max: 110,
        meaning: "Automotive manufacturing activity within expected band; supplier capacity/freight conditions stable.",
      },
      warning: {
        label: "WARNING",
        cutoff: "85–94.9 or 110.1–120 index points (outside normal band)",
        min: 85,
        max: 120,
        meaning: "Unusual contraction or overheating; may tighten capacity, extend lead times, or strain logistics. Evaluated as warning when outside normal but within this band.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "< 85 or > 120 index points",
        min: 0,
        max: 84.99,
        meaning: "Extreme contraction (<85) or surge (>120) signaling material supply-chain disruption risk. (Either extreme outside the 85–120 warning band triggers critical.)",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not INEGI standards). Two-sided band around 2018=100 baseline for academic scenario. Evaluation rule: normal if 95–110; warning if 85–120 but outside normal; critical if <85 or >120. Real monitoring should also use YoY % change and INEGI sector detail.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Supply Chain Analyst (monthly review).",
        investigate: "Review latest INEGI IMAI transport-equipment release and trend.",
        action: "No action; keep standard lead-time assumptions.",
        responseTime: "Within 5 business days of INEGI release.",
      },
      warning: {
        status: "WARNING",
        notify: "Procurement Manager and Supply Chain Analyst within 1 business day of review.",
        investigate: "Check Flexitech/Okawa lead times and capacity confirmations; review freight market tightness on Mexico–US lane.",
        action: "Increase order lead-time buffer, confirm secondary supplier capacity, review safety stock for brake-hose fittings.",
        responseTime: "Within 1 business day; sourcing review within 1 week.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Procurement Manager, Logistics Manager, and Finance Manager within 4 hours.",
        investigate: "Assess supplier allocation risk, port/border congestion signals, and customer demand commitments.",
        action: "Activate alternate sourcing, pre-book freight capacity, adjust production/delivery commitments, escalate to management.",
        responseTime: "Within 4 hours; mitigation plan within 2 business days.",
      },
    },
    history: [
      { label: "Jul", value: 101.0 },
      { label: "Aug", value: 101.8 },
      { label: "Sep", value: 102.0 },
      { label: "Oct", value: 102.6 },
      { label: "Nov", value: 102.1 },
      { label: "Dec", value: 102.4 },
    ],
    trendDirection: "flat",
    trendNote: "Illustrative 6-month scenario trend.",
  },
  {
    id: "transit-time-variance",
    name: "Shipment Transit-Time Variance (actual vs. 4-day planned midpoint)",
    category: "Security & Route",
    supplyChainLink:
      "Measures whether the SLP → Highway 57 → Nuevo Laredo → Laredo truck move meets the 3–5 day (4-day midpoint) plan for the 25,000-unit shipment.",
    classification: "LAGGING",
    rationale:
      "Transit-time variance is measured after or at completion of a shipment leg; it records an outcome that already occurred.",
    source: {
      name: "Carrier proof-of-delivery (POD) / GPS trip log vs. planned shipment record",
      organization: "Carrier trip records and buyer shipment log (project-controlled operational data)",
      url: "https://www.cbp.gov/trade/priority-issues/trade-agreements/free-trade-agreements/usmca",
      accessHow:
        "Calculated from project shipment log: actual transit days (pickup at Flexitech SLP to DAP Laredo delivery) minus planned midpoint (4.0 days). Source records are carrier POD timestamps and dispatch records. (CBP URL provided as related border-process reference; transit variance itself is an internal project metric.)",
      publicationFrequency: "Per shipment (updated when shipment closes)",
    },
    dashboardRefreshFrequency: "Weekly",
    unit: "days variance (actual − planned 4.0 days)",
    currentValue: 0.8,
    currentValueDisplay: "+0.8 days (illustrative)",
    dataStatus: "PROJECT-DERIVED DATA",
    dataStatusNote:
      "Project-derived illustrative value for the academic scenario. Calculation: actual transit days − 4.0 day planned midpoint (3–5 day range). Based on the scenario's stated transit assumption; no real carrier POD is attached.",
    lastUpdated: "2026-12-06 (scenario snapshot)",
    thresholds: {
      normal: {
        label: "NORMAL",
        cutoff: "≤ +0.5 days variance",
        min: -5,
        max: 0.5,
        meaning: "Transit within planned tolerance; DAP Laredo schedule reliable.",
      },
      warning: {
        label: "WARNING",
        cutoff: "+0.51 to +1.5 days variance",
        min: 0.51,
        max: 1.5,
        meaning: "Meaningful slip beyond plan; delivery appointment and downstream operations at risk.",
      },
      critical: {
        label: "CRITICAL",
        cutoff: "> +1.5 days variance",
        min: 1.51,
        meaning: "Severe delay exceeding planning range; likely service failure and customer impact.",
      },
      basis:
        "PROJECT-DEFINED OPERATING THRESHOLDS (not carrier/industry standard). Based on the scenario's stated 3–5 day transit window (midpoint 4.0 days) and DAP Laredo delivery commitment.",
    },
    responseProtocol: {
      normal: {
        status: "NORMAL",
        notify: "Logistics Manager (per-shipment close).",
        investigate: "Record actual pickup/delivery timestamps; compare to plan.",
        action: "Close shipment record; no escalation.",
        responseTime: "Within 1 business day of delivery.",
      },
      warning: {
        status: "WARNING",
        notify: "Logistics Manager and Supply Chain Analyst within 4 hours of delay confirmation.",
        investigate: "Identify delay cause (border, security, weather, carrier, documentation); confirm impact to receiving appointment.",
        action: "Notify receiving party of revised ETA, update carrier scorecard, add buffer to next shipment plan.",
        responseTime: "Within 4 hours of confirmed delay; root-cause logged within 2 business days.",
      },
      critical: {
        status: "CRITICAL",
        notify: "Logistics Manager, Procurement Manager, and customer receiving contact within 1 hour.",
        investigate: "Confirm shipment location and cause; determine if cargo is held, damaged, or missing; assess production-line impact.",
        action: "Activate contingency (expedite, partial delivery, backup inventory), open carrier claim if needed, escalate to management and run recovery plan.",
        responseTime: "Within 1 hour; recovery plan same day.",
      },
    },
    history: [
      { label: "Ship 1", value: 0.2 },
      { label: "Ship 2", value: -0.1 },
      { label: "Ship 3", value: 0.5 },
      { label: "Ship 4", value: 1.2 },
      { label: "Ship 5", value: 0.9 },
      { label: "Ship 6", value: 0.8 },
    ],
    trendDirection: "down",
    trendNote: "Illustrative per-shipment scenario trend (improving after spike).",
  },
];

export const INDICATOR_LAST_REVIEWED = "2026-12-06";
export const INDICATOR_POLICY_NOTE =
  "All thresholds are project-defined operating thresholds for this academic scenario unless explicitly stated otherwise. They are not official government, CBP, INEGI, SMN, or supplier standards. Scenario-assumption values are illustrative and do not represent live monitored conditions.";



