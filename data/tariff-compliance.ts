/**
 * Tariff & Compliance data for the brake-hose fitting scenario.
 *
 * The HTSUS code is a supplied working classification. No USMCA eligibility,
 * tariff rate, duty amount, or final customs outcome is asserted.
 */

import {
  productAssumption,
  shipmentAssumption,
} from "./business-scenario";

export const classificationSummary = {
  product: productAssumption.name,
  htsus: shipmentAssumption.workingHtsus,
  state: "Working assumption" as const,
  sourceNote:
    "Supplied in the project brief as a working HTSUS classification. It is not a binding ruling or verified final classification.",
  usmcaPosition:
    "Not assumed. Preferential treatment must not be claimed until origin documentation is verified.",
};

export const verificationLegend = [
  {
    id: "provided",
    label: "Provided in brief",
    description: "Value stated in the project brief. Still subject to review.",
  },
  {
    id: "working",
    label: "Working assumption",
    description: "Used for planning only; not a final determination.",
  },
  {
    id: "verified",
    label: "Verified",
    description: "No verified compliance conclusion is claimed in this prototype.",
  },
];

export interface ComplianceRequirement {
  id: string;
  title: string;
  detail: string;
  state: "Working assumption" | "Requires verification";
  category: "Classification" | "Origin" | "Customs" | "Supplier";
}

export const usmcaDocumentation: ComplianceRequirement[] = [
  {
    id: "origin-criterion",
    title: "Origin criterion support",
    detail:
      "The specific USMCA origin criterion for the brake-hose fittings has not been supplied.",
    state: "Requires verification",
    category: "Origin",
  },
  {
    id: "origin-affidavit",
    title: "Supplier origin affidavit",
    detail:
      "No signed origin statement from Flexitech Automotive Mexico was provided.",
    state: "Requires verification",
    category: "Supplier",
  },
  {
    id: "production-records",
    title: "Production and bill-of-materials records",
    detail:
      "Records needed to support origin and transformation were not provided.",
    state: "Requires verification",
    category: "Origin",
  },
  {
    id: "certification",
    title: "Certification of origin",
    detail:
      "None supplied. A certification must only be prepared after origin evidence is verified.",
    state: "Requires verification",
    category: "Origin",
  },
  {
    id: "recordkeeping",
    title: "Importer and exporter recordkeeping",
    detail:
      "Responsible parties and retention procedures have not been identified.",
    state: "Requires verification",
    category: "Customs",
  },
];

export const originVerificationChecks: ComplianceRequirement[] = [
  {
    id: "manufacturing-location",
    title: "Manufacturing location evidence",
    detail:
      "San Luis Potosí is supplied as the primary supplier location. Product manufacturing evidence was not supplied.",
    state: "Requires verification",
    category: "Supplier",
  },
  {
    id: "component-sourcing",
    title: "Component sourcing",
    detail:
      "Input materials and their countries of origin were not supplied.",
    state: "Requires verification",
    category: "Origin",
  },
  {
    id: "transformation",
    title: "Transformation record",
    detail:
      "Evidence showing how the fittings are produced was not supplied.",
    state: "Requires verification",
    category: "Origin",
  },
  {
    id: "origin-conclusion",
    title: "Origin determination conclusion",
    detail:
      "No final country-of-origin conclusion is available in the prototype.",
    state: "Requires verification",
    category: "Origin",
  },
];

export const customsEntryConsiderations: ComplianceRequirement[] = [
  {
    id: "htsus-support",
    title: "HTSUS classification support",
    detail:
      "8708.30.5090 is a working assumption. A classification rationale must be reviewed before filing.",
    state: "Working assumption",
    category: "Classification",
  },
  {
    id: "invoice",
    title: "Commercial invoice and packing list",
    detail:
      "Document content and ownership were not supplied.",
    state: "Requires verification",
    category: "Customs",
  },
  {
    id: "transport-record",
    title: "Bill of lading or truck manifest",
    detail:
      "Carrier and transport record details were not supplied.",
    state: "Requires verification",
    category: "Customs",
  },
  {
    id: "broker",
    title: "Customs broker or entry filer",
    detail:
      "Responsible entry party was not supplied.",
    state: "Requires verification",
    category: "Customs",
  },
  {
    id: "dap-terms",
    title: "DAP Laredo, Texas terms",
    detail:
      "Delivery term is provided in the brief; responsibility handoff details must still be reviewed.",
    state: "Working assumption",
    category: "Customs",
  },
  {
    id: "duty-treatment",
    title: "Duty treatment",
    detail:
      "No tariff rate or duty amount is calculated in this prototype.",
    state: "Requires verification",
    category: "Classification",
  },
];

export interface ComplianceRisk {
  id: string;
  title: string;
  description: string;
  potentialImpact: string;
  control: string;
}

export const complianceRisks: ComplianceRisk[] = [
  {
    id: "classification",
    title: "Classification accuracy",
    description:
      "The working HTSUS code has not been validated against the product description and a classification rationale.",
    potentialImpact:
      "An incorrect classification could create customs filing and duty-treatment errors.",
    control:
      "Review the classification with qualified customs support before entry.",
  },
  {
    id: "origin-evidence",
    title: "Origin evidence gap",
    description:
      "No origin evidence, production records, or supplier affidavit was supplied.",
    potentialImpact:
      "The shipment cannot support a preference claim until evidence is verified.",
    control:
      "Collect and review origin evidence before any USMCA position is taken.",
  },
  {
    id: "usmca-assumption",
    title: "USMCA assumption risk",
    description:
      "The project brief does not verify eligibility. This page does not assume qualification.",
    potentialImpact:
      "An unsupported preference claim could create compliance exposure.",
    control:
      "Treat USMCA eligibility as closed until documentation is verified.",
  },
  {
    id: "cost-conflict",
    title: "Conflicting cost models",
    description:
      "Source material contains conflicting landed-cost estimates with different USMCA assumptions.",
    potentialImpact:
      "Financial conclusions could be misleading if one model is selected without reconciliation.",
    control:
      "Keep tariff and landed-cost outputs unresolved until the models are reviewed.",
  },
  {
    id: "document-ownership",
    title: "Document ownership",
    description:
      "Responsible parties for invoice, manifest, and entry filing were not supplied.",
    potentialImpact:
      "Missing ownership can delay entry preparation and escalation.",
    control:
      "Assign document owners and confirm filing responsibilities.",
  },
];

export interface ComplianceChecklistItem {
  id: string;
  label: string;
  category: ComplianceRequirement["category"];
  detail: string;
}

export const complianceChecklist: ComplianceChecklistItem[] = [
  {
    id: "classification-rationale",
    label: "HTSUS classification rationale",
    category: "Classification",
    detail: "Validate 8708.30.5090 against the product description.",
  },
  {
    id: "binding-ruling",
    label: "Binding ruling status",
    category: "Classification",
    detail: "Confirm whether any ruling exists. None was supplied.",
  },
  {
    id: "supplier-affidavit",
    label: "Supplier origin affidavit",
    category: "Supplier",
    detail: "Request signed origin support from Flexitech Automotive Mexico.",
  },
  {
    id: "bill-of-materials",
    label: "Bill of materials",
    category: "Origin",
    detail: "Collect input material and country-of-origin details.",
  },
  {
    id: "transformation-record",
    label: "Transformation record",
    category: "Origin",
    detail: "Document the production steps performed in Mexico.",
  },
  {
    id: "certification-origin",
    label: "Certification of origin",
    category: "Origin",
    detail: "Prepare only after origin evidence is verified.",
  },
  {
    id: "commercial-invoice",
    label: "Commercial invoice",
    category: "Customs",
    detail: "Confirm content, owner, and consistency with shipment data.",
  },
  {
    id: "packing-list",
    label: "Packing list",
    category: "Customs",
    detail: "Confirm carton counts and unit quantities.",
  },
  {
    id: "transport-record",
    label: "Truck manifest or bill of lading",
    category: "Customs",
    detail: "Confirm carrier and transport document ownership.",
  },
  {
    id: "entry-filer",
    label: "Entry filer assignment",
    category: "Customs",
    detail: "Identify the customs broker or responsible filer.",
  },
];
