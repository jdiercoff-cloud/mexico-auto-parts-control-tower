"use client";

import { useState } from "react";
import type { SupplierRole } from "@/data/business-scenario";
import {
  supplierManagementLabel,
  supplierProfiles,
} from "@/data/supplier-management";
import ChartCard from "@/components/overview/chart-card";
import ScenarioBadge from "@/components/overview/scenario-badge";
import BackupSupplierRationale from "./backup-supplier-rationale";
import DocumentationChecklist from "./documentation-checklist";
import SupplierComparisonTable from "./supplier-comparison-table";
import SupplierProfileCard from "./supplier-profile-card";
import SupplierRiskConsiderations from "./supplier-risk-considerations";

type RoleFilter = "All" | SupplierRole;

const roleFilters: RoleFilter[] = ["All", "Primary", "Backup"];

export default function SupplierManagementView() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All");
  const primary = supplierProfiles.find((item) => item.role === "Primary");
  const backup = supplierProfiles.find((item) => item.role === "Backup");

  const visibleProfiles =
    roleFilter === "All"
      ? supplierProfiles
      : supplierProfiles.filter((supplier) => supplier.role === roleFilter);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 text-slate-900">
      <section
        aria-labelledby="supplier-management-heading"
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="text-sm font-semibold text-maroon-700">
            Supplier management
          </p>
          <h2
            id="supplier-management-heading"
            className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Supplier Management
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Focused view of the two suppliers named in the project brief for
            automotive brake-hose fittings. Only roles and locations are
            supplied facts; readiness items require verification.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <ScenarioBadge label="Prototype scenario" />
          <p className="text-xs text-slate-500">{supplierManagementLabel}</p>
        </div>
      </section>

      <section
        aria-label="Supplier summary"
        className="grid gap-4 sm:grid-cols-3"
      >
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Named suppliers
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            {supplierProfiles.length}
          </p>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">
            No additional suppliers included
          </p>
        </article>
        <article className="rounded-xl border border-maroon-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-maroon-700">
            Primary source
          </p>
          <p className="mt-2 break-words text-sm font-semibold leading-5 text-slate-950">
            {primary?.name ?? "Not provided"}
          </p>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">
            {primary?.location ?? "Not provided"}
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Backup source
          </p>
          <p className="mt-2 break-words text-sm font-semibold leading-5 text-slate-950">
            {backup?.name ?? "Not provided"}
          </p>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">
            {backup?.location ?? "Not provided"}
          </p>
        </article>
      </section>

      <section aria-labelledby="supplier-profiles-heading">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              id="supplier-profiles-heading"
              className="text-xl font-semibold tracking-tight text-slate-950"
            >
              Supplier profiles
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Filter the named sources by their role in the scenario.
            </p>
          </div>
          <div
            className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm"
            role="group"
            aria-label="Filter suppliers by role"
          >
            {roleFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={roleFilter === filter}
                onClick={() => setRoleFilter(filter)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  roleFilter === filter
                    ? "bg-maroon-800 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {visibleProfiles.map((supplier) => (
            <SupplierProfileCard key={supplier.id} supplier={supplier} />
          ))}
        </div>
      </section>

      <ChartCard
        title="Primary versus backup comparison"
        description="Side-by-side view of supplied facts and open information."
        footer="Provided means stated in the project brief. Every other row requires verification before use in a decision."
      >
        <SupplierComparisonTable />
      </ChartCard>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <SupplierRiskConsiderations />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <DocumentationChecklist />
        </div>
      </div>

      <BackupSupplierRationale />

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
        Prototype only. Supplier roles and locations are taken from the project
        brief. No performance score, financial data, certification, capability,
        or verification result is claimed here.
      </footer>
    </div>
  );
}
