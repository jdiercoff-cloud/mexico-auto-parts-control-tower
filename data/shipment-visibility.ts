/**
 * Mock shipment data for the Shipment Visibility page.
 *
 * Everything in this file is simulated for a portfolio prototype. There is no
 * GPS feed, carrier integration, border wait-time source, or real shipment.
 */

export type RouteCoordinate = [number, number];

export type LocationCode = "A" | "B" | "C";

export type LocationKind = "supplier" | "border" | "delivery";

export interface ShipmentLocation {
  code: LocationCode;
  kind: LocationKind;
  name: string;
  region: string;
  role: string;
  description: string;
  coordinates: RouteCoordinate;
  /**
   * Nuevo Laredo and Laredo are only a few kilometres apart, so their map
   * markers are offset for readability. A leader line connects each display
   * marker back to the real city coordinate.
   */
  displayCoordinates?: RouteCoordinate;
}

export const shipmentLocations: ShipmentLocation[] = [
  {
    code: "A",
    kind: "supplier",
    name: "San Luis Potosí",
    region: "San Luis Potosí, Mexico",
    role: "Supplier pickup",
    description:
      "Flexitech Automotive Mexico loads the 25,000-unit brake-hose fitting shipment for direct-truck departure on Mexican Highway 57.",
    coordinates: [22.1565, -100.9855],
  },
  {
    code: "B",
    kind: "border",
    name: "Nuevo Laredo",
    region: "Tamaulipas, Mexico",
    role: "Border crossing",
    description:
      "Named crossing from Mexico into the United States. This prototype does not connect to queue, customs, or live border data.",
    coordinates: [27.4762, -99.5164],
    displayCoordinates: [27.42, -99.87],
  },
  {
    code: "C",
    kind: "delivery",
    name: "Laredo, Texas",
    region: "Texas, United States",
    role: "Delivery destination",
    description:
      "Planned DAP delivery point in Laredo, Texas. Receipt and delivery are simulated only and are not confirmed by a carrier.",
    coordinates: [27.5036, -99.5075],
    displayCoordinates: [27.56, -99.12],
  },
];

/**
 * A simplified visual approximation of the planned road corridor:
 * San Luis Potosí → Highway 57 → Saltillo → Monterrey → Nuevo Laredo → Laredo.
 * It is intended for the prototype map, not turn-by-turn navigation.
 */
export const shipmentRoute: RouteCoordinate[] = [
  [22.1565, -100.9855],
  [22.32, -100.84],
  [22.6, -100.68],
  [22.9, -100.52],
  [23.2, -100.47],
  [23.65, -100.64],
  [24.0, -100.72],
  [24.4, -100.85],
  [24.8, -100.98],
  [25.1, -101.02],
  [25.42, -101.0],
  [25.6, -100.93],
  [25.72, -100.7],
  [25.72, -100.42],
  [25.95, -100.32],
  [26.25, -100.22],
  [26.55, -100.12],
  [26.85, -99.98],
  [27.15, -99.78],
  [27.38, -99.6],
  [27.4762, -99.5164],
  [27.5036, -99.5075],
];

export const shipmentDetails = {
  id: "MX-001",
  product: "Automotive brake-hose fittings",
  quantity: 25_000,
  merchandiseValueUsd: 175_000,
  supplier: "Flexitech Automotive Mexico",
  supplierLocation: "San Luis Potosí, Mexico",
  backupSupplier: "Okawa Mexicana",
  backupSupplierLocation: "Irapuato, Guanajuato, Mexico",
  destination: "Laredo, Texas, United States",
  transportation: "Direct truck",
  transitWindow: "3–5 days",
  statusLabel: "In Transit",
  statusDetail: "Approaching Nuevo Laredo",
  estimatedArrival: "Day 4 of transit",
  estimatedArrivalNote: "3–5 day planning window (simulated)",
  routeLabel: "San Luis Potosí → Nuevo Laredo → Laredo, Texas",
} as const;

export const simulatedShipmentStatus = {
  label: `${shipmentDetails.statusLabel} – ${shipmentDetails.statusDetail}`,
  detail:
    "Prototype status only. No GPS, carrier feed, customs event, or real-time shipment tracking is connected.",
} as const;

export const truckProgressPercent = 86;

function distanceKm(a: RouteCoordinate, b: RouteCoordinate) {
  const earthRadiusKm = 6371;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const deltaLat = ((b[0] - a[0]) * Math.PI) / 180;
  const deltaLng = ((b[1] - a[1]) * Math.PI) / 180;
  const haversine =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(haversine));
}

/** Returns a point at the given fraction of the planned route's length. */
export function pointAlongRoute(
  route: RouteCoordinate[],
  fraction: number,
): RouteCoordinate {
  if (route.length === 0) {
    return [0, 0];
  }

  const clamped = Math.min(1, Math.max(0, fraction));
  const segments = route.slice(1).map((point, index) => {
    const previous = route[index];
    return {
      from: previous,
      to: point,
      length: distanceKm(previous, point),
    };
  });
  const totalLength = segments.reduce(
    (total, segment) => total + segment.length,
    0,
  );
  const targetLength = totalLength * clamped;
  let travelled = 0;

  for (const segment of segments) {
    if (travelled + segment.length >= targetLength) {
      const segmentFraction =
        segment.length === 0
          ? 0
          : (targetLength - travelled) / segment.length;

      return [
        segment.from[0] + (segment.to[0] - segment.from[0]) * segmentFraction,
        segment.from[1] + (segment.to[1] - segment.from[1]) * segmentFraction,
      ];
    }

    travelled += segment.length;
  }

  return route[route.length - 1];
}

/** Simulated current truck position, placed before the Nuevo Laredo crossing. */
export const truckPosition = pointAlongRoute(
  shipmentRoute,
  truckProgressPercent / 100,
);

export type MilestoneState = "complete" | "current" | "pending";

export interface ShipmentMilestone {
  id: string;
  title: string;
  location: string;
  state: MilestoneState;
  detail: string;
}

export const shipmentMilestones: ShipmentMilestone[] = [
  {
    id: "shipment-created",
    title: "Shipment created",
    location: "Control tower record",
    state: "complete",
    detail: "Mock shipment record MX-001 created for this prototype.",
  },
  {
    id: "supplier-pickup",
    title: "Supplier pickup",
    location: "Flexitech Automotive Mexico, San Luis Potosí",
    state: "complete",
    detail: "Simulated pickup completed at the primary supplier facility.",
  },
  {
    id: "in-transit-mexico",
    title: "In transit through Mexico",
    location: "Mexican Highway 57 corridor",
    state: "current",
    detail:
      "Simulated truck position is approaching Nuevo Laredo. No live location is used.",
  },
  {
    id: "nuevo-laredo-crossing",
    title: "Nuevo Laredo border crossing",
    location: "Nuevo Laredo, Tamaulipas, Mexico",
    state: "pending",
    detail:
      "Named crossing point. Awaiting a simulated border-crossing milestone.",
  },
  {
    id: "customs-clearance",
    title: "Customs clearance",
    location: "Laredo port of entry",
    state: "pending",
    detail:
      "Simulated customs step. No broker activity or clearance event is connected.",
  },
  {
    id: "delivered-laredo",
    title: "Delivered in Laredo, Texas",
    location: "Laredo, Texas, United States",
    state: "pending",
    detail:
      "Simulated final delivery milestone. No proof of delivery is represented.",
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
