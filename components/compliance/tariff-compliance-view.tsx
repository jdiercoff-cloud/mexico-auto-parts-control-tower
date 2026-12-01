"use client";

import { useState } from "react";
import ChartCard from "@/components/overview/chart-card";
import PageIntro from "@/components/layout/page-intro";
import { StateBadge } from "@/components/shared/status-badges";
import {
  classificationSummary,
  complianceChecklist,
  complianceRisks,
  customsEntryConsiderations,
  originVerificationChecks,
  usmcaDocumentation,
  verificationLegend,
  type ComplianceRequirement,
} from "@/data/tariff-compliance";

type CategoryFilter = "All" | ComplianceRequirement["category"];

const categoryFilters: CategoryFilter[] = [
  "All",
  "Classification",
  "Origin",
  "Customs",
  "Supplier",
];

export default function TariffComplianceView() {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("All");
  const [reviewedItems, setReviewedItems] = useState<string[]>([]);

  const visibleChecklist =
    categoryFilter === "All"
      ? complianceChecklist
      : complianceChecklist.filter(
          (item) => item.category === categoryFilter,
        );

  function toggleReviewed(id: string) {
    setReviewedItems((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 text-slate-900">
      <PageIntro
        headingId="tariff-compliance-heading"
        eyebrow="Tariff & compliance"
        title="Tariff & Compliance"
        description="Working classification and compliance verification view for the brake-hose fitting shipment. No USMCA eligibility, tariff rate, or duty result is asserted."
        badgeLabel="Working assumptions"
        note="No verified compliance conclusion claimed"
      />

      <section className="grid gap-4 lg:grid-cols-12">
        <article className="rounded-xl border border-maroon-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Product classification
              </p>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-maroon-800">
                {classificationSummary.htsus}
              </p>
              <p className="mt-2 text-sm font-medium text-slate-900">
                {classificationSummary.product}
              </p>
            </div>
            <StateBadge state="Working assumption" />
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-600">
            {classificationSummary.sourceNote}
          </p>
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-xs font-semibold text-amber-900">
              USMCA position: not assumed
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-800">
              {classificationSummary.usmcaPosition}
            </p>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Evidence legend
          </p>
          <div className="mt-4 space-y-3">
            {verificationLegend.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
              >
                <p className="text-xs font-semibold text-slate-900">
                  {item.label}
                </p>
                <p className="mt-1 text-[11px] leading-4 text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-600">
            Verified compliance items in this prototype: none.
          </p>
        </article>
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <ChartCard
            title="USMCA documentation requirements"
            description="Items that would be needed if preferential treatment were pursued."
            footer="These are verification requirements, not proof that the product qualifies."
          >
            <RequirementList items={usmcaDocumentation} />
          </ChartCard>
        </div>
        <div className="min-w-0 xl:col-span-5">
          <ChartCard
            title="Country-of-origin verification"
            description="Evidence needed before an origin conclusion can be made."
            footer="The supplier location is supplied; the product's origin conclusion is not."
          >
            <RequirementList items={originVerificationChecks} />
          </ChartCard>
        </div>
      </div>

      <ChartCard
        title="Customs entry considerations"
        description="Information to review before an entry package is considered ready."
        footer="No tariff rate, duty amount, or final customs outcome is calculated here."
      >
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Consideration</th>
                <th className="px-4 py-3 font-semibold">Detail</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customsEntryConsiderations.map((item) => (
                <tr key={item.id}>
                  <th
                    scope="row"
                    className="px-4 py-3 align-top font-medium text-slate-800"
                  >
                    {item.title}
                  </th>
                  <td className="px-4 py-3 align-top text-slate-600">
                    {item.detail}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <StateBadge state={item.state} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      <ChartCard
        title="Tariff and trade compliance risks"
        description="Illustrative control concerns for analyst review."
        footer="No verified incident, audit finding, or tariff determination is represented."
      >
        <div className="grid gap-3 md:grid-cols-2">
          {complianceRisks.map((risk) => (
            <article
              key={risk.id}
              className="min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-950">
                  {risk.title}
                </h4>
                <StateBadge state="Illustrative" />
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {risk.description}
              </p>
              <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                <p className="text-[11px] leading-4 text-slate-500">
                  <span className="font-semibold text-slate-700">
                    Potential impact:
                  </span>{" "}
                  {risk.potentialImpact}
                </p>
                <p className="text-[11px] leading-4 text-slate-500">
                  <span className="font-semibold text-slate-700">
                    Control:
                  </span>{" "}
                  {risk.control}
                </p>
              </div>
            </article>
          ))}
        </div>
      </ChartCard>

      <ChartCard
        title="Documents and information checklist"
        description="Filter by category and track local prototype review only."
        footer="Checking an item does not verify it. External evidence and internal approval are still required."
      >
        <div
          className="mt-4 inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm"
          role="group"
          aria-label="Filter compliance checklist by category"
        >
          {categoryFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={categoryFilter === filter}
              onClick={() => setCategoryFilter(filter)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                categoryFilter === filter
                  ? "bg-maroon-800 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Showing {visibleChecklist.length} of {complianceChecklist.length}{" "}
          checklist items.
        </p>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {visibleChecklist.map((item) => {
            const reviewed = reviewedItems.includes(item.id);

            return (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3"
              >
                <input
                  type="checkbox"
                  checked={reviewed}
                  onChange={() => toggleReviewed(item.id)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-maroon-700 focus:ring-maroon-500"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-slate-900">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                    {item.detail}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      {item.category}
                    </span>
                    <StateBadge state="Requires verification" />
                    {reviewed ? (
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-sky-700">
                        Local review noted
                      </span>
                    ) : null}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </ChartCard>

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
        Prototype only. HTSUS 8708.30.5090 is a working assumption. No USMCA
        qualification, tariff rate, duty amount, or verified customs outcome is
        claimed.
      </footer>
    </div>
  );
}

function RequirementList({
  items,
}: {
  items: ComplianceRequirement[];
}) {
  return (
    <ul className="mt-5 space-y-2.5">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
            <StateBadge state={item.state} />
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-600">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}
