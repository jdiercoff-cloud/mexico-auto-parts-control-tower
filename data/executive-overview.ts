import type { Shipment, ShipmentStatus } from "./shipments";

export const SIMULATED_DATA_LABEL = "Simulated prototype data";

export interface ShipmentIntel {
  shipmentId: string;
  declaredValueUsd: number;
  units: number;
  plannedTransitDays: number;
  projectedTransitDays: number;
  transportationCostUsd: number;
}

type ShipmentIntelValues = Omit<ShipmentIntel, "shipmentId">;

/**
 * Fictional commercial and logistics values attached to the Stage 1 shipment
 * records. Every number below is invented for the prototype.
 */
const intelligenceByShipment: Record<string, ShipmentIntelValues> = {
  "SHP-2401": {
    declaredValueUsd: 182_500,
    units: 4_200,
    plannedTransitDays: 4,
    projectedTransitDays: 4,
    transportationCostUsd: 8_600,
  },
  "SHP-2402": {
    declaredValueUsd: 128_000,
    units: 3_100,
    plannedTransitDays: 5,
    projectedTransitDays: 6,
    transportationCostUsd: 7_200,
  },
  "SHP-2403": {
    declaredValueUsd: 214_000,
    units: 2_600,
    plannedTransitDays: 4,
    projectedTransitDays: 7,
    transportationCostUsd: 9_400,
  },
  "SHP-2404": {
    declaredValueUsd: 168_000,
    units: 1_900,
    plannedTransitDays: 5,
    projectedTransitDays: 5,
    transportationCostUsd: 8_100,
  },
  "SHP-2405": {
    declaredValueUsd: 96_000,
    units: 5_400,
    plannedTransitDays: 3,
    projectedTransitDays: 3,
    transportationCostUsd: 4_300,
  },
  "SHP-2406": {
    declaredValueUsd: 246_000,
    units: 1_500,
    plannedTransitDays: 6,
    projectedTransitDays: 6,
    transportationCostUsd: 12_800,
  },
  "SHP-2407": {
    declaredValueUsd: 154_000,
    units: 2_200,
    plannedTransitDays: 6,
    projectedTransitDays: 6,
    transportationCostUsd: 11_200,
  },
  "SHP-2408": {
    declaredValueUsd: 198_000,
    units: 1_750,
    plannedTransitDays: 5,
    projectedTransitDays: 8,
    transportationCostUsd: 10_500,
  },
  "SHP-2409": {
    declaredValueUsd: 117_000,
    units: 2_800,
    plannedTransitDays: 3,
    projectedTransitDays: 3,
    transportationCostUsd: 3_900,
  },
  "SHP-2410": {
    declaredValueUsd: 143_000,
    units: 3_600,
    plannedTransitDays: 4,
    projectedTransitDays: 5,
    transportationCostUsd: 6_800,
  },
  "SHP-2411": {
    declaredValueUsd: 132_000,
    units: 2_400,
    plannedTransitDays: 5,
    projectedTransitDays: 5,
    transportationCostUsd: 7_600,
  },
  "SHP-2412": {
    declaredValueUsd: 176_000,
    units: 2_000,
    plannedTransitDays: 4,
    projectedTransitDays: 7,
    transportationCostUsd: 8_900,
  },
};

export const shipmentIntel: ShipmentIntel[] = Object.entries(
  intelligenceByShipment,
).map(([shipmentId, values]) => ({ shipmentId, ...values }));

export interface ExecutiveOverviewMetrics {
  totalShipmentValueUsd: number;
  unitsInTransit: number;
  estimatedTransitDays: number;
  modeledTransportationExpenditureUsd: number;
  activeShipmentCount: number;
  trackedShipmentCount: number;
}

export function getExecutiveOverviewMetrics(
  shipments: Shipment[],
): ExecutiveOverviewMetrics {
  let totalShipmentValueUsd = 0;
  let unitsInTransit = 0;
  let modeledTransportationExpenditureUsd = 0;
  let projectedTransitDayTotal = 0;
  let activeShipmentCount = 0;

  for (const shipment of shipments) {
    const intel = intelligenceByShipment[shipment.id];
    if (!intel) continue;

    totalShipmentValueUsd += intel.declaredValueUsd;
    modeledTransportationExpenditureUsd += intel.transportationCostUsd;

    if (shipment.status === "In Transit") {
      unitsInTransit += intel.units;
    }

    if (shipment.status !== "Delivered") {
      projectedTransitDayTotal += intel.projectedTransitDays;
      activeShipmentCount += 1;
    }
  }

  return {
    totalShipmentValueUsd,
    unitsInTransit,
    estimatedTransitDays:
      activeShipmentCount === 0
        ? 0
        : Math.round((projectedTransitDayTotal / activeShipmentCount) * 10) / 10,
    modeledTransportationExpenditureUsd,
    activeShipmentCount,
    trackedShipmentCount: shipments.length,
  };
}

export interface StatusSlice {
  status: ShipmentStatus;
  count: number;
}

const statusOrder: ShipmentStatus[] = [
  "In Transit",
  "At Border",
  "Delayed",
  "Delivered",
];

export function getStatusBreakdown(shipments: Shipment[]): StatusSlice[] {
  return statusOrder.map((status) => ({
    status,
    count: shipments.filter((item) => item.status === status).length,
  }));
}

export interface RouteStage {
  id: string;
  label: string;
  role: string;
  detail: string;
  tone: "maroon" | "sky" | "amber" | "emerald";
}

export const simulatedRouteStages: RouteStage[] = [
  {
    id: "origin",
    label: "San Luis Potosí",
    role: "Origin consolidation",
    detail: "Simulated supplier pickup and load assembly.",
    tone: "maroon",
  },
  {
    id: "highway",
    label: "Highway 57",
    role: "Line-haul corridor",
    detail: "Simulated domestic transport leg.",
    tone: "sky",
  },
  {
    id: "mexican-border",
    label: "Nuevo Laredo",
    role: "Border handoff",
    detail: "Simulated customs and carrier transfer point.",
    tone: "amber",
  },
  {
    id: "us-entry",
    label: "Laredo, Texas",
    role: "U.S. entry",
    detail: "Simulated U.S. receipt and onward distribution.",
    tone: "emerald",
  },
];

export function getLaredoSampleCount(shipments: Shipment[]) {
  return shipments.filter((item) => item.crossing === "Laredo, TX").length;
}

export interface SupplierComparisonRow {
  supplier: string;
  shortName: string;
  shipmentCount: number;
  valueUsd: number;
  units: number;
  highRiskCount: number;
  averageProjectedTransitDays: number;
}

const supplierShortNames: Record<string, string> = {
  "Aceros del Bajío": "Aceros Bajío",
  "Arneses de Córdoba": "Arneses Córdoba",
  "Fundiciones de Silao": "Fundiciones Silao",
  "Metalform Saltillo": "Metalform Saltillo",
  "Plásticos del Centro": "Plásticos Centro",
  "Transmisiones de Guanajuato": "Transmisiones Gto.",
  "Ruedas de Monterrey": "Ruedas Monterrey",
  "Termoflux Puebla": "Termoflux Puebla",
  "Interiores de Tijuana": "Interiores Tijuana",
  "Precisión San Luis": "Precisión SLP",
  "Aluminios del Norte": "Aluminios Norte",
  "Embragues León": "Embragues León",
};

export function getSupplierComparison(
  shipments: Shipment[],
): SupplierComparisonRow[] {
  const grouped = new Map<
    string,
    SupplierComparisonRow & { projectedTransitDayTotal: number }
  >();

  for (const shipment of shipments) {
    const intel = intelligenceByShipment[shipment.id];
    if (!intel) continue;

    const current = grouped.get(shipment.supplier) ?? {
      supplier: shipment.supplier,
      shortName: supplierShortNames[shipment.supplier] ?? shipment.supplier,
      shipmentCount: 0,
      valueUsd: 0,
      units: 0,
      highRiskCount: 0,
      averageProjectedTransitDays: 0,
      projectedTransitDayTotal: 0,
    };

    current.shipmentCount += 1;
    current.valueUsd += intel.declaredValueUsd;
    current.units += intel.units;
    current.projectedTransitDayTotal += intel.projectedTransitDays;
    if (shipment.risk === "High") {
      current.highRiskCount += 1;
    }

    grouped.set(shipment.supplier, current);
  }

  return Array.from(grouped.values())
    .map(({ projectedTransitDayTotal, ...row }) => ({
      ...row,
      averageProjectedTransitDays:
        Math.round((projectedTransitDayTotal / row.shipmentCount) * 10) / 10,
    }))
    .sort((a, b) => b.valueUsd - a.valueUsd);
}

export type AlertSeverity = "high" | "medium" | "low";

export interface PriorityAlert {
  id: string;
  category: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  metric: string;
  action: string;
}

const complianceReviewShipmentIds = ["SHP-2402", "SHP-2411"];

export function getPriorityAlerts(shipments: Shipment[]): PriorityAlert[] {
  const delayedCount = shipments.filter(
    (item) => item.status === "Delayed",
  ).length;
  const laredoDelayedCount = shipments.filter(
    (item) => item.status === "Delayed" && item.crossing === "Laredo, TX",
  ).length;
  const highRiskCount = shipments.filter((item) => item.risk === "High").length;
  const complianceReviewCount = shipments.filter((item) =>
    complianceReviewShipmentIds.includes(item.id),
  ).length;

  return [
    {
      id: "border-delays",
      category: "Border delays",
      title: `${laredoDelayedCount} delayed samples at Laredo`,
      description:
        "A simulated queue scenario affects the delayed records assigned to the Laredo crossing.",
      severity: "high",
      metric: `${delayedCount} delayed records`,
      action: "Review exception queue",
    },
    {
      id: "highway-security",
      category: "Highway security",
      title: "Highway 57 route watch",
      description:
        "Prototype security scenario for the supplied corridor. No real-world incident is represented.",
      severity: "medium",
      metric: "1 simulated corridor",
      action: "Monitor route stages",
    },
    {
      id: "supplier-disruption",
      category: "Supplier disruption",
      title: `${highRiskCount} high-risk supplier records`,
      description:
        "Simulated disruption exposure for the suppliers attached to high-risk shipments.",
      severity: "high",
      metric: `${highRiskCount} high-risk records`,
      action: "Inspect supplier exposure",
    },
    {
      id: "compliance-documentation",
      category: "Compliance documentation",
      title: `${complianceReviewCount} documentation reviews`,
      description:
        "Simulated completeness check on selected customs documentation records.",
      severity: "low",
      metric: `${complianceReviewCount} in review`,
      action: "Open checklist",
    },
  ];
}

export interface CountryRiskDimension {
  id: string;
  label: string;
  shortLabel: string;
  score: number;
}

/**
 * Invented 0-100 indices for the prototype. These are not external or
 * real-world country-risk ratings.
 */
export const simulatedMexicoRiskDimensions: CountryRiskDimension[] = [
  { id: "security", label: "Security", shortLabel: "Security", score: 68 },
  { id: "customs", label: "Customs throughput", shortLabel: "Customs", score: 61 },
  { id: "roads", label: "Road infrastructure", shortLabel: "Roads", score: 52 },
  {
    id: "supplier",
    label: "Supplier concentration",
    shortLabel: "Suppliers",
    score: 74,
  },
  { id: "currency", label: "Currency exposure", shortLabel: "Currency", score: 46 },
  { id: "docs", label: "Documentation readiness", shortLabel: "Docs", score: 39 },
];

export interface CountryRiskSummary {
  score: number;
  band: "High" | "Elevated" | "Moderate";
}

export function getMexicoRiskSummary(): CountryRiskSummary {
  const total = simulatedMexicoRiskDimensions.reduce(
    (sum, dimension) => sum + dimension.score,
    0,
  );
  const score = Math.round(total / simulatedMexicoRiskDimensions.length);

  return {
    score,
    band: score >= 70 ? "High" : score >= 50 ? "Elevated" : "Moderate",
  };
}
