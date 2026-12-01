/**
 * Supplier Management data for the brake-hose fitting scenario.
 *
 * Only the supplier names, roles, and locations are supplied facts. Every
 * readiness, documentation, and risk item below is explicitly open and marked
 * as requiring verification. No scores, certifications, pricing, or supplier
 * capabilities are asserted.
 */

import {
  supplierAssumptions,
  type SupplierRole,
} from "./business-scenario";

export const supplierManagementLabel =
  "Prototype supplier view · requires verification";

export interface SupplierProfile extends SupplierRoleProfileBase {
  role: SupplierRole;
}

interface SupplierRoleProfileBase {
  id: string;
  name: string;
  location: string;
  roleDetail: string;
  provided: string;
  openItem: string;
}

export const supplierProfiles: SupplierProfile[] = supplierAssumptions.map(
  (supplier) => ({
    id: supplier.id,
    name: supplier.name,
    role: supplier.role,
    location: supplier.location,
    roleDetail: supplier.roleDetail,
    provided: supplier.provided,
    openItem: supplier.openItem,
  }),
);

export type VerificationState = "Provided" | "Requires verification";

export interface ComparisonRow {
  id: string;
  label: string;
  primary: string;
  backup: string;
  state: VerificationState;
}

export const supplierComparisonRows: ComparisonRow[] = [
  {
    id: "role",
    label: "Role in scenario",
    primary: "Primary supplier",
    backup: "Backup supplier",
    state: "Provided",
  },
  {
    id: "location",
    label: "Location",
    primary: "San Luis Potosí, Mexico",
    backup: "Irapuato, Guanajuato, Mexico",
    state: "Provided",
  },
  {
    id: "product-context",
    label: "Scenario product",
    primary: "Automotive brake-hose fittings",
    backup: "Automotive brake-hose fittings",
    state: "Provided",
  },
  {
    id: "commercial",
    label: "Commercial terms",
    primary: "Not supplied",
    backup: "Not supplied",
    state: "Requires verification",
  },
  {
    id: "performance",
    label: "Performance data",
    primary: "Not supplied",
    backup: "Not supplied",
    state: "Requires verification",
  },
  {
    id: "certifications",
    label: "Certifications",
    primary: "Not supplied",
    backup: "Not supplied",
    state: "Requires verification",
  },
  {
    id: "alternate-route",
    label: "Alternate route data",
    primary: "Not applicable to the supplied route",
    backup: "Not supplied",
    state: "Requires verification",
  },
];

export interface SupplierRiskConsideration {
  id: string;
  title: string;
  appliesTo: "Both suppliers" | SupplierRole;
  consideration: string;
  informationGap: string;
  verificationNeed: string;
}

export const supplierRiskConsiderations: SupplierRiskConsideration[] = [
  {
    id: "primary-concentration",
    title: "Primary-source concentration",
    appliesTo: "Primary",
    consideration:
      "The supplied shipment names one primary supplier. A disruption at that facility would affect the planned source until a backup activation path is documented.",
    informationGap:
      "No activation criteria, lead time, or capacity evidence was supplied.",
    verificationNeed: "Confirm the backup activation process before relying on it.",
  },
  {
    id: "backup-readiness",
    title: "Backup readiness",
    appliesTo: "Backup",
    consideration:
      "Okawa Mexicana is identified as a contingency source, but the supplied scenario does not include an alternate price, route, or transit assumption.",
    informationGap:
      "Alternate routing, commercial terms, and scheduling data were not supplied.",
    verificationNeed: "Collect and verify a complete backup plan.",
  },
  {
    id: "network-dependency",
    title: "Network dependency",
    appliesTo: "Both suppliers",
    consideration:
      "Both named suppliers are located in Mexico and no third source or alternate border strategy is included in the project brief.",
    informationGap:
      "No additional source or alternate crossing strategy was supplied.",
    verificationNeed:
      "Confirm whether the two-source network meets continuity requirements.",
  },
  {
    id: "documentation-control",
    title: "Documentation control",
    appliesTo: "Both suppliers",
    consideration:
      "No supplier certifications, origin records, or qualification documents were supplied for either source.",
    informationGap:
      "Certification status, validity, and country-of-origin evidence are not available in the prototype.",
    verificationNeed:
      "Request and review documents before making a compliance claim.",
  },
];

export interface DocumentationItem {
  id: string;
  label: string;
  appliesTo: "Both suppliers" | SupplierRole;
  detail: string;
  state: VerificationState;
}

export const documentationItems: DocumentationItem[] = [
  {
    id: "legal-entity",
    label: "Legal entity and business registration",
    appliesTo: "Both suppliers",
    detail: "Confirm the exact contracting entity for each named supplier.",
    state: "Requires verification",
  },
  {
    id: "quality-system",
    label: "Quality management certification",
    appliesTo: "Both suppliers",
    detail: "Certification type and validity were not provided.",
    state: "Requires verification",
  },
  {
    id: "traceability",
    label: "Product and process traceability records",
    appliesTo: "Both suppliers",
    detail: "Record-keeping approach for the brake-hose fitting order is not provided.",
    state: "Requires verification",
  },
  {
    id: "origin",
    label: "Country-of-origin support",
    appliesTo: "Both suppliers",
    detail: "No origin evidence is supplied; do not assume USMCA eligibility.",
    state: "Requires verification",
  },
  {
    id: "customs-docs",
    label: "Customs and export documentation",
    appliesTo: "Both suppliers",
    detail: "Document ownership and readiness are not provided.",
    state: "Requires verification",
  },
  {
    id: "backup-activation",
    label: "Backup activation agreement",
    appliesTo: "Backup",
    detail: "Activation terms, timing, and contact path are not supplied.",
    state: "Requires verification",
  },
];

export interface BackupRationale {
  id: string;
  title: string;
  detail: string;
}

export const backupRationale: BackupRationale[] = [
  {
    id: "continuity",
    title: "Continuity of supply",
    detail:
      "A second named source reduces dependence on a single facility if the primary plan is disrupted. Availability is not assumed and must still be confirmed.",
  },
  {
    id: "contingency",
    title: "Defined contingency path",
    detail:
      "Naming a backup in advance gives the analyst a clear fallback option to evaluate during an exception, instead of starting supplier discovery at that moment.",
  },
  {
    id: "geography",
    title: "Geographic diversification",
    detail:
      "The backup is located in a different Mexican state. That can support contingency planning, although actual coverage requires verification.",
  },
  {
    id: "decision-readiness",
    title: "Clearer decision ownership",
    detail:
      "Separating primary and backup roles makes it explicit which supplier assumptions need extra documentation before an activation decision is made.",
  },
];
