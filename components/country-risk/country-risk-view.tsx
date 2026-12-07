"use client";

import { useState } from "react";
import ChartCard from "@/components/overview/chart-card";
import PageIntro from "@/components/layout/page-intro";
import { StateBadge } from "@/components/shared/status-badges";
import {
  countryRisks,
  riskExecutiveSummary,
  riskLegend,
  riskMatrixAxes,
  type RiskLevel,
} from "@/data/country-risk";
import RiskIndicatorsSection from "@/components/country-risk/risk-indicators-section";

const levelStyles: Record<RiskLevel, string> = {
  High: "bg-rose-50 text-rose-700 ring-rose-200",
  Medium: "bg-amber-50 text-amber-700 ring-amber-200",
  Low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

type LevelFilter = "All" | RiskLevel;

const levelFilters: LevelFilter[] = ["All", "High", "Medium", "Low"];

export default function CountryRiskView() {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("All");
  const visibleRisks =
    levelFilter === "All"
      ? countryRisks
      : countryRisks.filter((risk) => risk.riskLevel === levelFilter);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 text-slate-900">
      <PageIntro
        headingId="country-risk-heading"
        eyebrow="Country risk"
        title="Country Risk"
        description="Illustrative risk assessment for the Mexico automotive supply chain supporting the brake-hose fitting shipment. No live intelligence or verified incident data is used."
        badgeLabel="Illustrative assessment"
        note="Not live intelligence or an external rating"
      />

      <section aria-label="Executive summary" className="grid gap-4 lg:grid-cols-12">
        <article className="rounded-xl border border-maroon-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-maroon-700">
                {riskExecutiveSummary.title}
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-slate-950">
                {riskExecutiveSummary.headline}
              </h3>
            </div>
            <StateBadge state="Illustrative" />
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-600">
            Scope: {riskExecutiveSummary.scope}. {riskExecutiveSummary.basis}
          </p>
          <ul className="mt-4 space-y-2">
            {riskExecutiveSummary.keyMessages.map((message) => (
              <li
                key={message}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs leading-5 text-slate-600"
              >
                {message}
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Assessment snapshot
          </p>
          <div className="mt-4 space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <p className="text-[11px] text-slate-500">Risks assessed</p>
              <p className="mt-1 text-2xl font-semibold text-slate-950">
                {countryRisks.length}
              </p>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3">
              <p className="text-[11px] text-rose-700">
                Highest illustrative priority
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950">
                Highway 57 transportation security
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <p className="text-[11px] text-slate-500">Data basis</p>
              <p className="mt-1 text-sm font-semibold text-slate-950">
                Project assumptions only
              </p>
            </div>
          </div>
          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">
            Levels describe planning priority only. They are not probabilities,
            verified ratings, or live alerts.
          </p>
        </article>
      </section>

      <ChartCard
        title="Illustrative risk matrix"
        description="Qualitative placement by likelihood and impact. Filter to inspect each level."
        footer="Matrix placement is an illustrative project assessment. It does not represent verified incident data or live intelligence."
      >
        <div
          className="mt-4 inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm"
          role="group"
          aria-label="Filter risks by illustrative level"
        >
          {levelFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={levelFilter === filter}
              onClick={() => setLevelFilter(filter)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                levelFilter === filter
                  ? "bg-maroon-800 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {filter === "All" ? "All levels" : filter}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {riskLegend.map((item) => (
            <span
              key={item.level}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${levelStyles[item.level]}`}
              title={item.description}
            >
              {item.level} â€” illustrative
            </span>
          ))}
        </div>

        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[110px_repeat(3,minmax(0,1fr))] gap-2">
              <div />
              {riskMatrixAxes.impacts.map((impact) => (
                <div
                  key={impact}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                >
                  Impact: {impact}
                </div>
              ))}

              {riskMatrixAxes.likelihoods.map((likelihood) => (
                <div key={likelihood} className="contents">
                  <div className="flex items-center justify-center rounded-lg bg-slate-100 px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    Likelihood: {likelihood}
                  </div>
                  {riskMatrixAxes.impacts.map((impact) => {
                    const cellRisks = visibleRisks.filter(
                      (risk) =>
                        risk.likelihood === likelihood &&
                        risk.impact === impact,
                    );

                    return (
                      <div
                        key={`${likelihood}-${impact}`}
                        className="min-h-[104px] rounded-lg border border-slate-200 bg-slate-50/60 p-2"
                      >
                        {cellRisks.length === 0 ? (
                          <p className="text-center text-[10px] text-slate-400">
                            No illustrative risk placed here
                          </p>
                        ) : (
                          <div className="space-y-1.5">
                            {cellRisks.map((risk) => (
                              <div
                                key={risk.id}
                                className={`rounded-md px-2 py-1.5 text-[10px] font-semibold ring-1 ring-inset ${levelStyles[risk.riskLevel]}`}
                              >
                                {risk.title}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </ChartCard>

      <section aria-labelledby="risk-register-heading">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              id="risk-register-heading"
              className="text-xl font-semibold tracking-tight text-slate-950"
            >
              Risk register
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Showing {visibleRisks.length} of {countryRisks.length} illustrative
              risks.
            </p>
          </div>
          <StateBadge state="Illustrative" />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {visibleRisks.map((risk) => (
            <article
              key={risk.id}
              className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {risk.category}
                  </p>
                  <h4 className="mt-1 text-sm font-semibold leading-5 text-slate-950">
                    {risk.title}
                  </h4>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${levelStyles[risk.riskLevel]}`}
                >
                  {risk.riskLevel} Â· illustrative
                </span>
              </div>

              <p className="mt-3 text-xs leading-5 text-slate-600">
                {risk.description}
              </p>

              <div className="mt-4 flex-1 space-y-2 border-t border-slate-100 pt-3">
                <p className="text-[11px] leading-4 text-slate-500">
                  <span className="font-semibold text-slate-700">
                    Potential supply chain impact:
                  </span>{" "}
                  {risk.potentialImpact}
                </p>
                <p className="text-[11px] leading-4 text-slate-500">
                  <span className="font-semibold text-slate-700">
                    Suggested mitigation:
                  </span>{" "}
                  {risk.mitigation}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <span>Likelihood: {risk.likelihood}</span>
                <span aria-hidden="true">Â·</span>
                <span>Impact: {risk.impact}</span>
                <span aria-hidden="true">Â·</span>
                <StateBadge state="Illustrative" />
              </div>
            </article>
          ))}
        </div>
      </section>

      <RiskIndicatorsSection />

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
        Prototype only. The qualitative risk register above uses illustrative project assessments.
        The Risk Indicators &amp; Early Warning section uses named sources and mixed data statuses
        (live-source-referenced, project-derived, scenario assumption) as labeled per indicator.
        Thresholds are project-defined operating thresholds for this academic scenario, not official
        government or agency standards. No values are claimed as live unless explicitly labeled LIVE DATA.
      </footer>
    </div>
  );
}


