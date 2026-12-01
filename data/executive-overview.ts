/**
 * Compatibility layer for older overview components.
 *
 * The active Executive Overview reads data/business-scenario.ts directly.
 * This file keeps the previous exported shapes so retained components still
 * compile, but all values now come from the supplied brake-hose scenario.
 */

import {
  productAssumption,
  reviewItems,
  routeStages as scenarioRouteStages,
  shipmentAssumption,
  supplierAssumptions,
  type ReviewPriority,
  type RouteStage as ScenarioRouteStage,
} from "./business-scenario";
import type { Shipment, ShipmentStatus } from "./shipments";

export const SIMULATED_DATA_LABEL = "Scenario assumptions";

export interface ShipmentIntel {
  shipmentId: string;
  declaredValueUsd: number;
  units: number;
  plannedTransitDays: number;
  projectedTransitDays: number;
  transportationCostUsd: number;
}

export const shipmentIntel: ShipmentIntel[] = [
  {
    shipmentId: shipmentAssumption.id,
    declaredValueUsd: productAssumption.merchandiseValueUsd,
    units: productAssumption.quantityUnits,
    plannedTransitDays: shipmentAssumption.transitMaxDays,
    projectedTransitDays: shipmentAssumption.transitMaxDays,
    transportationCostUsd: shipmentAssumption.freightUsd,
  },
];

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
  void shipments;

  return {
    totalShipmentValueUsd: productAssumption.merchandiseValueUsd,
    unitsInTransit: 0,
    estimatedTransitDays: shipmentAssumption.transitMaxDays,
    modeledTransportationExpenditureUsd: shipmentAssumption.freightUsd,
    activeShipmentCount: 0,
    trackedShipmentCount: 1,
  };
}

export interface StatusSlice {
  status: ShipmentStatus;
  count: number;
}

const statusOrder: ShipmentStatus[] = [
  "Planning scenario",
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

export type RouteStage = ScenarioRouteStage;

export const simulatedRouteStages: RouteStage[] = scenarioRouteStages;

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

export function getSupplierComparison(
  shipments: Shipment[],
): SupplierComparisonRow[] {
  void shipments;

  return supplierAssumptions.map((supplier) => ({
    supplier: supplier.name,
    shortName: supplier.name,
    shipmentCount: supplier.role === "Primary" ? 1 : 0,
    valueUsd:
      supplier.role === "Primary" ? productAssumption.merchandiseValueUsd : 0,
    units: supplier.role === "Primary" ? productAssumption.quantityUnits : 0,
    highRiskCount: 0,
    averageProjectedTransitDays:
      supplier.role === "Primary" ? shipmentAssumption.transitMaxDays : 0,
  }));
}

export type AlertSeverity = ReviewPriority;

export interface PriorityAlert {
  id: string;
  category: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  metric: string;
  action: string;
}

export function getPriorityAlerts(shipments: Shipment[]): PriorityAlert[] {
  void shipments;

  return reviewItems.map((item) => ({
    id: item.id,
    category: item.category,
    title: item.title,
    description: item.description,
    severity: item.priority,
    metric: item.metric,
    action: item.action,
  }));
}

export interface CountryRiskDimension {
  id: string;
  label: string;
  shortLabel: string;
  score: number;
}

/**
 * No country-risk index was supplied for this scenario. The array is empty so
 * the retired radar component cannot display invented scores.
 */
export const simulatedMexicoRiskDimensions: CountryRiskDimension[] = [];

export interface CountryRiskSummary {
  score: number;
  band: "High" | "Elevated" | "Moderate";
}

export function getMexicoRiskSummary(): CountryRiskSummary {
  return {
    score: 0,
    band: "Moderate",
  };
}
