/**
 * Landed Cost Analysis data for the brake-hose fitting scenario.
 *
 * Only supplied cost inputs are displayed as known values. Conflicting model
 * outputs are retained for reconciliation only. No final landed cost, duty,
 * tariff rate, or selected scenario is published.
 */

export interface KnownCostInput {
  id: string;
  label: string;
  value: string;
  classification: "Volume" | "Pricing" | "Merchandise" | "Logistics" | "Terms";
  note: string;
}

export const knownCostInputs: KnownCostInput[] = [
  {
    id: "quantity",
    label: "Quantity",
    value: "25,000 units",
    classification: "Volume",
    note: "Provided scenario assumption",
  },
  {
    id: "unit-price",
    label: "Unit price",
    value: "$7.00",
    classification: "Pricing",
    note: "Provided scenario assumption",
  },
  {
    id: "merchandise",
    label: "Merchandise value",
    value: "$175,000",
    classification: "Merchandise",
    note: "25,000 units × $7.00",
  },
  {
    id: "freight",
    label: "Estimated freight",
    value: "$2,875",
    classification: "Logistics",
    note: "Direct truck estimate",
  },
  {
    id: "customs-coordination",
    label: "Customs coordination",
    value: "$500",
    classification: "Logistics",
    note: "Provided estimate",
  },
  {
    id: "incoterm",
    label: "Incoterm",
    value: "DAP Laredo, Texas",
    classification: "Terms",
    note: "Supplied delivery term",
  },
];

export const costScopeNotes = [
  "Duty, tariff, tax, insurance, unloading, and other unprovided costs are excluded.",
  "No final landed-cost total or per-unit landed-cost result is calculated on this page.",
  "USMCA eligibility is not assumed; cost models must not be selected on that basis.",
];

export interface ConflictingModel {
  id: string;
  name: string;
  shortName: string;
  figures: Array<{ id: string; label: string; value: string }>;
  note: string;
}

export const conflictingModels: ConflictingModel[] = [
  {
    id: "model-a",
    name: "Reported USMCA-based model",
    shortName: "Model A",
    figures: [
      { id: "a-usmca", label: "Under USMCA", value: "$7.07 / unit" },
      { id: "a-no-usmca", label: "Without USMCA", value: "$9.02 / unit" },
    ],
    note: "Reported in source material. USMCA eligibility is not verified, so neither figure is adopted.",
  },
  {
    id: "model-b",
    name: "Earlier landed-cost model",
    shortName: "Earlier model",
    figures: [
      { id: "b-low", label: "Earlier estimate 1", value: "$20.68 / unit" },
      { id: "b-high", label: "Earlier estimate 2", value: "$26.38 / unit" },
    ],
    note: "Reported in earlier project material. The difference from Model A has not been reconciled.",
  },
];

export const reconciliationWarning = {
  title: "Cost reconciliation required before any financial conclusion",
  summary:
    "The project material contains conflicting landed-cost models. This page shows them only as unresolved source figures. No model is treated as correct, and no final landed cost is calculated from them.",
  points: [
    "Do not combine the per-unit model figures with the known input totals.",
    "Do not choose between the USMCA and non-USMCA figures until origin is verified.",
    "Do not publish a final per-unit or total landed cost until the models are reconciled.",
  ],
};
