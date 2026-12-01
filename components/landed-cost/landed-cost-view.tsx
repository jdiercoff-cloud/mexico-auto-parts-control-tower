"use client";

import { useState } from "react";
import ChartCard from "@/components/overview/chart-card";
import PageIntro from "@/components/layout/page-intro";
import { StateBadge } from "@/components/shared/status-badges";
import {
  conflictingModels,
  costScopeNotes,
  knownCostInputs,
  reconciliationWarning,
} from "@/data/landed-cost";

type ModelFilter = "Both" | "model-a" | "model-b";

export default function LandedCostView() {
  const [modelFilter, setModelFilter] = useState<ModelFilter>("Both");
  const visibleModels =
    modelFilter === "Both"
      ? conflictingModels
      : conflictingModels.filter((model) => model.id === modelFilter);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 text-slate-900">
      <PageIntro
        headingId="landed-cost-heading"
        eyebrow="Landed cost analysis"
        title="Landed Cost Analysis"
        description="Known cost inputs for the 25,000-unit brake-hose fitting shipment, with unresolved cost models kept separate from verified planning values."
        badgeLabel="Known inputs only"
        note="No final landed cost published"
      />

      <section
        role="alert"
        aria-labelledby="reconciliation-heading"
        className="rounded-xl border border-amber-300 bg-amber-50 p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">
            !
          </span>
          <StateBadge state="Requires verification" />
          <h3
            id="reconciliation-heading"
            className="text-lg font-semibold tracking-tight text-amber-950"
          >
            {reconciliationWarning.title}
          </h3>
        </div>
        <p className="mt-3 text-sm leading-6 text-amber-900">
          {reconciliationWarning.summary}
        </p>
        <ul className="mt-3 grid gap-2 text-xs leading-5 text-amber-900 sm:grid-cols-3">
          {reconciliationWarning.points.map((point) => (
            <li
              key={point}
              className="rounded-lg border border-amber-200 bg-white/70 p-3"
            >
              {point}
            </li>
          ))}
        </ul>
      </section>

      <ChartCard
        title="Known cost inputs"
        description="Values supplied in the project brief or directly stated from those assumptions."
        footer="These inputs are shown individually. No combined landed-cost total is presented."
      >
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Input</th>
                <th className="px-4 py-3 font-semibold">Provided value</th>
                <th className="px-4 py-3 font-semibold">Classification</th>
                <th className="px-4 py-3 font-semibold">Note</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {knownCostInputs.map((input) => (
                <tr key={input.id}>
                  <th
                    scope="row"
                    className="px-4 py-3 font-medium text-slate-800"
                  >
                    {input.label}
                  </th>
                  <td className="px-4 py-3 font-semibold text-slate-950">
                    {input.value}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {input.classification}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{input.note}</td>
                  <td className="px-4 py-3">
                    <StateBadge state="Provided" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      <section className="grid gap-5 lg:grid-cols-12">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Scope boundary
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-slate-950">
            What is included and excluded
          </h3>
          <ul className="mt-4 space-y-2">
            {costScopeNotes.map((note) => (
              <li
                key={note}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs leading-5 text-slate-600"
              >
                {note}
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-xl border border-maroon-200 bg-white p-5 shadow-sm lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-maroon-700">
            Delivery basis
          </p>
          <p className="mt-3 font-mono text-xl font-semibold text-slate-950">
            DAP Laredo, Texas
          </p>
          <p className="mt-3 text-xs leading-5 text-slate-600">
            The Incoterm is supplied. Responsibility handoff and any costs not
            explicitly listed in the project brief remain unconfirmed.
          </p>
          <div className="mt-4">
            <StateBadge state="Working assumption" />
          </div>
        </article>
      </section>

      <ChartCard
        title="Conflicting cost models — reconciliation view"
        description="Reported figures are displayed for review only. None is selected or recalculated."
        footer="No multiplication, total, or landed-cost conclusion is derived from these figures in this prototype."
      >
        <div
          className="mt-4 inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm"
          role="group"
          aria-label="Filter conflicting cost models"
        >
          {(["Both", "model-a", "model-b"] as ModelFilter[]).map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={modelFilter === filter}
              onClick={() => setModelFilter(filter)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                modelFilter === filter
                  ? "bg-maroon-800 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {filter === "Both"
                ? "Both models"
                : conflictingModels.find((model) => model.id === filter)
                    ?.shortName}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {visibleModels.map((model) => (
            <article
              key={model.id}
              className="min-w-0 rounded-lg border border-amber-200 bg-amber-50/50 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-950">
                  {model.name}
                </h4>
                <StateBadge state="Requires verification" />
              </div>
              <dl className="mt-3 space-y-2">
                {model.figures.map((figure) => (
                  <div
                    key={figure.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-white/80 px-3 py-2"
                  >
                    <dt className="text-xs text-slate-600">{figure.label}</dt>
                    <dd className="font-mono text-sm font-semibold text-slate-950">
                      {figure.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[11px] leading-5 text-amber-900">
                {model.note}
              </p>
            </article>
          ))}
        </div>
      </ChartCard>

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
        Prototype only. Known inputs are supplied assumptions. Reported model
        figures are unresolved source material and must be reconciled before any
        final landed-cost or tariff conclusion is made.
      </footer>
    </div>
  );
}
