"use client";

import { useState } from "react";
import ChartCard from "@/components/overview/chart-card";
import MetricCard from "@/components/overview/metric-card";
import PageIntro from "@/components/layout/page-intro";
import { StateBadge } from "@/components/shared/status-badges";
import {
  routeStageDetails,
  shipmentDetails,
  shipmentMilestones,
  shipmentRisks,
  simulatedShipmentStatus,
} from "@/data/shipment-visibility";
import { formatNumber } from "@/lib/format";

const toneStyles = {
  maroon: { bubble: "bg-maroon-800", label: "text-maroon-700" },
  sky: { bubble: "bg-sky-600", label: "text-sky-700" },
  amber: { bubble: "bg-amber-500", label: "text-amber-700" },
  emerald: { bubble: "bg-emerald-600", label: "text-emerald-700" },
};

export default function ShipmentVisibilityView() {
  const [selectedStageId, setSelectedStageId] = useState(
    routeStageDetails[0].id,
  );
  const selectedStage =
    routeStageDetails.find((stage) => stage.id === selectedStageId) ??
    routeStageDetails[0];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 text-slate-900">
      <PageIntro
        headingId="shipment-visibility-heading"
        eyebrow="Shipment visibility"
        title="Shipment Visibility"
        description={`${formatNumber(shipmentDetails.quantity)} ${shipmentDetails.product} moving on a planned direct-truck route from ${shipmentDetails.origin} to ${shipmentDetails.destination}. This page is a planning simulation, not live tracking.`}
        badgeLabel="Simulated scenario"
        note="No GPS, carrier feed, or real-time border data"
      />

      <section
        aria-label="Shipment summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Planned quantity"
          value={formatNumber(shipmentDetails.quantity)}
          description={shipmentDetails.product}
          detail={`Shipment ID ${shipmentDetails.id}`}
          tone="maroon"
        />
        <MetricCard
          label="Supplier origin"
          value="San Luis Potosí"
          description={shipmentDetails.supplier}
          detail="Primary supplier location"
          tone="sky"
        />
        <MetricCard
          label="Estimated transit"
          value={shipmentDetails.transitLabel}
          description="Planning estimate"
          detail={shipmentDetails.transportMode}
          tone="amber"
        />
        <MetricCard
          label="Simulated status"
          value="Planned"
          description={simulatedShipmentStatus.label}
          detail="Not dispatched · not live"
          tone="emerald"
        />
      </section>

      <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <StateBadge state="Simulated" />
          <StateBadge state="Not live" />
          <p className="text-sm font-semibold text-sky-900">
            This is a simulated shipment status, not real-time tracking.
          </p>
        </div>
        <p className="mt-2 text-xs leading-5 text-sky-800">
          {simulatedShipmentStatus.detail}
        </p>
      </div>

      <ChartCard
        title="Planned route diagram"
        description="Select a stage to see the analyst note for that point in the route."
        footer="This is a route diagram, not a geographic map. No live position, distance, or border wait time is displayed."
      >
        <div className="relative grid gap-3 md:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-5 hidden h-px bg-slate-200 md:block" />
          {routeStageDetails.map((stage, index) => {
            const styles = toneStyles[stage.tone];
            const isSelected = stage.id === selectedStage.id;

            return (
              <button
                key={stage.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedStageId(stage.id)}
                className={`relative z-10 min-w-0 rounded-lg border p-3 text-left transition ${
                  isSelected
                    ? "border-maroon-300 bg-maroon-50/60 shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${styles.bubble}`}
                  >
                    {index + 1}
                  </span>
                  <p className="min-w-0 truncate text-xs font-semibold text-slate-900">
                    {stage.label}
                  </p>
                </div>
                <p
                  className={`mt-2 text-[10px] font-semibold uppercase tracking-wide ${styles.label}`}
                >
                  {stage.role}
                </p>
                <p className="mt-1 text-[11px] leading-4 text-slate-500">
                  {stage.detail}
                </p>
              </button>
            );
          })}
        </div>

        <article className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Analyst view
            </p>
            <StateBadge state="Simulated" />
          </div>
          <h4 className="mt-1 text-sm font-semibold text-slate-950">
            {selectedStage.label}
          </h4>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            {selectedStage.analystNote}
          </p>
        </article>
      </ChartCard>

      <ChartCard
        title="Shipment milestone timeline"
        description="Planned milestones only. No milestone has been confirmed as complete."
        footer="Milestone states are simulated planning labels. No event timestamps or proof of delivery are represented."
      >
        <ol className="relative space-y-4 border-l border-slate-200 pl-6">
          {shipmentMilestones.map((milestone) => (
            <li key={milestone.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[1.6rem] top-1 h-3 w-3 rounded-full border-2 border-white bg-maroon-500 ring-1 ring-maroon-200"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-950">
                  {milestone.title}
                </h4>
                <div className="flex items-center gap-2">
                  <StateBadge state={milestone.state} />
                  <StateBadge state="Simulated" />
                </div>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {milestone.location}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {milestone.detail}
              </p>
            </li>
          ))}
        </ol>
      </ChartCard>

      <ChartCard
        title="Potential transportation and border risks"
        description="Illustrative project assessment items for analyst review."
        footer="No incident report, live alert, border wait time, or verified security rating is used."
      >
        <div className="grid gap-3 md:grid-cols-2">
          {shipmentRisks.map((risk) => (
            <article
              key={risk.id}
              className="min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  {risk.category}
                </span>
                <StateBadge state="Illustrative" />
              </div>
              <h4 className="mt-2 text-sm font-semibold text-slate-950">
                {risk.title}
              </h4>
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
                    Mitigation:
                  </span>{" "}
                  {risk.mitigation}
                </p>
              </div>
            </article>
          ))}
        </div>
      </ChartCard>

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
        Prototype only. The shipment status, milestones, route stages, and risk
        notes are simulated or illustrative. This page does not claim live GPS,
        real-time tracking, verified border data, or confirmed delivery.
      </footer>
    </div>
  );
}
