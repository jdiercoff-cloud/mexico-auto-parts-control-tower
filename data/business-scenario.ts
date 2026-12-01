/**
 * Authoritative local data for the brake-hose fitting supply chain scenario.
 *
 * Every value here is either supplied by the project brief or explicitly
 * marked as open. Nothing in this file represents live tracking, a final
 * tariff decision, or a published landed-cost calculation.
 */

export const scenarioLabel = "Provided project assumptions";

export interface ProductAssumption {
  name: string;
  category: string;
  quantityUnits: number;
  unitPriceUsd: number;
  merchandiseValueUsd: number;
}

export const productAssumption: ProductAssumption = {
  name: "Automotive brake-hose fittings",
  category: "Automotive component",
  quantityUnits: 25_000,
  unitPriceUsd: 7,
  merchandiseValueUsd: 175_000,
};

export type SupplierRole = "Primary" | "Backup";

export interface SupplierAssumption {
  id: string;
  name: string;
  role: SupplierRole;
  location: string;
  roleDetail: string;
  provided: string;
  openItem: string;
}

export const supplierAssumptions: SupplierAssumption[] = [
  {
    id: "flexitech",
    name: "Flexitech Automotive Mexico",
    role: "Primary",
    location: "San Luis Potosí, Mexico",
    roleDetail: "Origin supplier for the planned 25,000-unit shipment.",
    provided: "Selected as primary supplier; origin location supplied.",
    openItem: "No supplier performance or qualification record was supplied.",
  },
  {
    id: "okawa",
    name: "Okawa Mexicana",
    role: "Backup",
    location: "Irapuato, Guanajuato, Mexico",
    roleDetail: "Contingency source if the primary plan cannot be used.",
    provided: "Selected as backup supplier; location supplied.",
    openItem: "No backup price, route, or transit assumption was supplied.",
  },
];

export interface RouteStage {
  id: string;
  label: string;
  role: string;
  detail: string;
  tone: "maroon" | "sky" | "amber" | "emerald";
}

export const routeStages: RouteStage[] = [
  {
    id: "origin",
    label: "San Luis Potosí",
    role: "Supplier origin",
    detail: "Flexitech Automotive Mexico · primary supplier",
    tone: "maroon",
  },
  {
    id: "highway-57",
    label: "Mexican Highway 57",
    role: "Planned corridor",
    detail: "Overland route from the supplier region toward the border.",
    tone: "sky",
  },
  {
    id: "nuevo-laredo",
    label: "Nuevo Laredo",
    role: "Mexican border point",
    detail: "Named crossing point before entry into the United States.",
    tone: "amber",
  },
  {
    id: "laredo",
    label: "Laredo, Texas",
    role: "DAP destination",
    detail: "Delivery point stated in the supplied Incoterm.",
    tone: "emerald",
  },
];

export interface ShipmentAssumption {
  id: string;
  transportMode: string;
  freightUsd: number;
  customsCoordinationUsd: number;
  transitMinDays: number;
  transitMaxDays: number;
  incoterm: string;
  workingHtsus: string;
}

export const shipmentAssumption: ShipmentAssumption = {
  id: "SCN-BHF-25000",
  transportMode: "Direct truck",
  freightUsd: 2_875,
  customsCoordinationUsd: 500,
  transitMinDays: 3,
  transitMaxDays: 5,
  incoterm: "DAP Laredo, Texas",
  workingHtsus: "8708.30.5090",
};

export type CostInputClass = "Merchandise value" | "Logistics input";

export interface CostInput {
  id: string;
  label: string;
  valueUsd: number;
  classification: CostInputClass;
  note: string;
}

export const costInputs: CostInput[] = [
  {
    id: "merchandise",
    label: "Merchandise value",
    valueUsd: productAssumption.merchandiseValueUsd,
    classification: "Merchandise value",
    note: "25,000 units × $7.00",
  },
  {
    id: "freight",
    label: "Estimated freight",
    valueUsd: shipmentAssumption.freightUsd,
    classification: "Logistics input",
    note: "Direct truck estimate",
  },
  {
    id: "customs-coordination",
    label: "Customs coordination",
    valueUsd: shipmentAssumption.customsCoordinationUsd,
    classification: "Logistics input",
    note: "Provided estimate",
  },
];

export interface ScenarioFact {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export const scenarioFacts: ScenarioFact[] = [
  {
    id: "product",
    label: "Product",
    value: productAssumption.name,
    detail: productAssumption.category,
  },
  {
    id: "quantity",
    label: "Quantity",
    value: "25,000 units",
    detail: "Planned shipment quantity",
  },
  {
    id: "unit-price",
    label: "Unit price",
    value: "$7.00",
    detail: "Provided assumption",
  },
  {
    id: "transport",
    label: "Transportation",
    value: shipmentAssumption.transportMode,
    detail: "No carrier or live tracking supplied",
  },
  {
    id: "incoterm",
    label: "Incoterm",
    value: shipmentAssumption.incoterm,
    detail: "Stated delivery term",
  },
  {
    id: "htsus",
    label: "Working HTSUS",
    value: shipmentAssumption.workingHtsus,
    detail: "Working classification, not a final ruling",
  },
];

export type ReviewPriority = "high" | "medium" | "low";

export interface ReviewItem {
  id: string;
  category: string;
  title: string;
  description: string;
  metric: string;
  action: string;
  priority: ReviewPriority;
}

export const reviewItems: ReviewItem[] = [
  {
    id: "usmca",
    category: "Trade compliance",
    title: "USMCA eligibility is not assumed",
    description:
      "Preferential treatment requires verified origin documentation before it is claimed.",
    metric: "Origin proof required",
    action: "Verify documentation",
    priority: "high",
  },
  {
    id: "landed-cost",
    category: "Cost control",
    title: "Final landed cost is intentionally withheld",
    description:
      "Source material contains conflicting landed-cost estimates. Reconciliation is required before publication.",
    metric: "Reconciliation open",
    action: "Hold calculation",
    priority: "high",
  },
  {
    id: "htsus",
    category: "Classification",
    title: "HTSUS code is a working assumption",
    description:
      "8708.30.5090 is the supplied working classification. Duty treatment must be confirmed before final filing.",
    metric: "Working classification",
    action: "Validate code",
    priority: "medium",
  },
  {
    id: "backup",
    category: "Sourcing resilience",
    title: "Backup supplier data is incomplete",
    description:
      "Okawa Mexicana is identified as backup, but no alternate price, route, or transit assumption was supplied.",
    metric: "Data needed",
    action: "Collect assumptions",
    priority: "medium",
  },
];

export interface DataBoundary {
  id: string;
  label: string;
  value: string;
  state: string;
}

export const dataBoundaries: DataBoundary[] = [
  {
    id: "tracking",
    label: "Shipment status",
    value: "Planning scenario only",
    state: "Not live",
  },
  {
    id: "usmca",
    label: "USMCA eligibility",
    value: "Not assumed",
    state: "Open",
  },
  {
    id: "landed-cost",
    label: "Final landed cost",
    value: "Not published",
    state: "Open",
  },
  {
    id: "duty",
    label: "Duty and tariff amount",
    value: "Not calculated",
    state: "Open",
  },
];
