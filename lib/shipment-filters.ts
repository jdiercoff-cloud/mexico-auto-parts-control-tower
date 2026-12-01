import type { RiskLevel, Shipment, ShipmentStatus } from "@/data/shipments";

export type ShipmentSort =
  | "eta-asc"
  | "eta-desc"
  | "part-asc"
  | "risk-high";

export interface ShipmentFilterState {
  query: string;
  status: ShipmentStatus | "All";
  crossing: string;
  sort: ShipmentSort;
}

const riskRank: Record<RiskLevel, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
  "Not assessed": 3,
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function getCrossingOptions(items: Shipment[]): string[] {
  return Array.from(new Set(items.map((item) => item.crossing))).sort((a, b) =>
    a.localeCompare(b),
  );
}

export function filterAndSortShipments(
  items: Shipment[],
  filters: ShipmentFilterState,
): Shipment[] {
  const query = normalize(filters.query.trim());

  const filtered = items.filter((item) => {
    const matchesQuery =
      query.length === 0 ||
      normalize(item.partName).includes(query) ||
      normalize(item.partNumber).includes(query) ||
      normalize(item.supplier).includes(query);

    const matchesStatus =
      filters.status === "All" || item.status === filters.status;

    const matchesCrossing =
      filters.crossing === "All" || item.crossing === filters.crossing;

    return matchesQuery && matchesStatus && matchesCrossing;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "eta-desc":
        return b.eta.localeCompare(a.eta);
      case "part-asc":
        return a.partName.localeCompare(b.partName);
      case "risk-high":
        return riskRank[a.risk] - riskRank[b.risk] || a.eta.localeCompare(b.eta);
      case "eta-asc":
      default:
        return a.eta.localeCompare(b.eta);
    }
  });
}
