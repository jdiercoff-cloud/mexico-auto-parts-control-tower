/**
 * Shipment Visibility data for the brake-hose fitting scenario.
 *
 * This is a planning simulation. No GPS feed, carrier milestone, border wait
 * time, or real-time shipment status is represented.
 */

import {
  productAssumption,
  routeStages,
  shipmentAssumption,
  supplierAssumptions,
} from "./business-scenario";

const primarySupplier = supplierAssumptions.find(
  (supplier) => supplier.role === "Primary",
);

export const shipmentDetails = {
  id: shipmentAssumption.id,
  product: productAssumption.name,
  quantity: productAssumption.quantityUnits,
  supplier: primarySupplier?.name ?? "Flexitech Automotive Mexico",
  origin: primarySupplier?.location ?? "San Luis Potosí, Mexico",
  destination: "Laredo, Texas",
  crossing: "Nuevo Laredo",
  transportMode: shipmentAssumption.transportMode,
  transitLabel: `${shipmentAssumption.transitMinDays}–${shipmentAssumption.transitMaxDays} days`,
  incoterm: shipmentAssumption.incoterm,
};

export const simulatedShipmentStatus = {
  label: "Planned — not dispatched",
  detail:
    "Prototype status only. No GPS, carrier feed, customs event, or real-time shipment tracking is connected.",
};

export interface RouteStageDetail {
  id: string;
  label: string;
  role: string;
  detail: string;
  analystNote: string;
  tone: "maroon" | "sky" | "amber" | "emerald";
}

const analystNotes: Record<string, string> = {
  origin:
    "Confirm supplier readiness and departure documentation before treating this stage as actionable.",
  "highway-57":
    "The corridor is a planning assumption. No road condition, security incident, or live location is provided.",
  "nuevo-laredo":
    "Border handoff is a named crossing point only. No dwell time, queue data, or customs clearance event is supplied.",
  laredo:
    "Laredo is the stated DAP delivery point. Receipt confirmation and carrier handoff details are not supplied.",
};

export const routeStageDetails: RouteStageDetail[] = routeStages.map(
  (stage) => ({
    ...stage,
    analystNote: analystNotes[stage.id] ?? "Requires verification.",
  }),
);

export interface Milestone {
  id: string;
  title: string;
  location: string;
  state: "Planned" | "Pending";
  detail: string;
}

export const shipmentMilestones: Milestone[] = [
  {
    id: "order-release",
    title: "Order release",
    location: shipmentDetails.origin,
    state: "Planned",
    detail: "Simulated planning milestone. No release date was supplied.",
  },
  {
    id: "supplier-pickup",
    title: "Supplier pickup",
    location: "Flexitech Automotive Mexico facility",
    state: "Planned",
    detail: "Direct truck pickup is assumed; carrier identity is not provided.",
  },
  {
    id: "line-haul",
    title: "Highway 57 line-haul",
    location: "Mexican Highway 57 corridor",
    state: "Pending",
    detail: "Planned domestic leg. No GPS or road-status feed is represented.",
  },
  {
    id: "border-handoff",
    title: "Nuevo Laredo border handoff",
    location: "Nuevo Laredo, Mexico",
    state: "Pending",
    detail: "Crossing point only. No dwell time or clearance result is supplied.",
  },
  {
    id: "us-delivery",
    title: "U.S. delivery",
    location: shipmentDetails.destination,
    state: "Pending",
    detail: "DAP Laredo delivery point. Receipt confirmation is not provided.",
  },
];

export interface ShipmentRisk {
  id: string;
  title: string;
  category: "Transportation" | "Border" | "Documentation" | "Sourcing";
  description: string;
  potentialImpact: string;
  mitigation: string;
}

export const shipmentRisks: ShipmentRisk[] = [
  {
    id: "highway-security",
    title: "Highway 57 transportation security",
    category: "Transportation",
    description:
      "Illustrative exposure on the planned overland corridor. No cargo-theft incident or live security data is supplied.",
    potentialImpact:
      "A disruption could delay the planned 3–5 day transit and affect delivery to Laredo.",
    mitigation:
      "Review carrier security procedures and route controls before dispatch. Confirm with verified operational data.",
  },
  {
    id: "border-dwell",
    title: "Nuevo Laredo border dwell",
    category: "Border",
    description:
      "Illustrative border-handoff risk at the named crossing. No queue time or customs release time is supplied.",
    potentialImpact:
      "Additional dwell could extend transit beyond the planning estimate.",
    mitigation:
      "Confirm broker readiness, document completeness, and crossing procedures before dispatch.",
  },
  {
    id: "documentation-readiness",
    title: "Documentation readiness",
    category: "Documentation",
    description:
      "Origin and customs documents were not provided for this prototype.",
    potentialImpact:
      "Incomplete records could hold the shipment at the border or prevent a compliant entry.",
    mitigation:
      "Complete the Tariff & Compliance checklist and verify evidence before filing.",
  },
  {
    id: "primary-source-disruption",
    title: "Primary-source disruption",
    category: "Sourcing",
    description:
      "The shipment names one primary supplier. Backup activation criteria were not supplied.",
    potentialImpact:
      "A primary facility disruption could interrupt the planned supply flow.",
    mitigation:
      "Review the backup supplier plan and confirm activation requirements.",
  },
];
