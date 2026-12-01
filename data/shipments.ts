/**
 * Legacy shipment-shaped record, now limited to the supplied scenario.
 * It is retained so the existing table components still compile, but the
 * Executive Overview uses data/business-scenario.ts as its source of truth.
 */

export type ShipmentStatus =
  | "Planning scenario"
  | "At Border"
  | "Delayed"
  | "Delivered";

export type RiskLevel = "Not assessed" | "Low" | "Medium" | "High";

export interface Shipment {
  id: string;
  partNumber: string;
  partName: string;
  supplier: string;
  origin: string;
  destination: string;
  crossing: string;
  eta: string;
  status: ShipmentStatus;
  risk: RiskLevel;
}

export const shipments: Shipment[] = [
  {
    id: "SCN-BHF-25000",
    partNumber: "Not provided",
    partName: "Automotive brake-hose fittings",
    supplier: "Flexitech Automotive Mexico",
    origin: "San Luis Potosí, Mexico",
    destination: "Laredo, Texas",
    crossing: "Laredo, TX",
    eta: "3–5 days",
    status: "Planning scenario",
    risk: "Not assessed",
  },
];

export interface DashboardSummary {
  total: number;
  inTransit: number;
  atBorder: number;
  delayed: number;
  highRisk: number;
}

export function getDashboardSummary(items: Shipment[]): DashboardSummary {
  return {
    total: items.length,
    inTransit: 0,
    atBorder: items.filter((item) => item.status === "At Border").length,
    delayed: items.filter((item) => item.status === "Delayed").length,
    highRisk: items.filter((item) => item.risk === "High").length,
  };
}
