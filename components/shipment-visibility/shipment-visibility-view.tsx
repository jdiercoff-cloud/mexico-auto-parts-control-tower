"use client";

import ChartCard from "@/components/overview/chart-card";
import MetricCard from "@/components/overview/metric-card";
import PageIntro from "@/components/layout/page-intro";
import { StateBadge } from "@/components/shared/status-badges";
import ShipmentRouteMap from "@/components/shipment-visibility/shipment-route-map";
import {
  shipmentDetails,
  shipmentMilestones,
  shipmentRisks,
  simulatedShipmentStatus,
  truckProgressPercent,
  type MilestoneState,
} from "@/data/shipment-visibility";
import { formatNumber, formatUsd } from "@/lib/format";

const milestoneStyles: Record<
  MilestoneState,
  {
    card: string;
    dot: string;
    label: string;
    chip: string;
  }
> = {
  complete: {
    card: "border-emerald-200 bg-emerald-50/50",
    dot: "bg-emerald-600 text-white",
    label: "text-emerald-700",
    chip: "bg-emerald-100 text-emerald-800",
  },
  current: {
    card: "border-blue-300 bg-blue-50/70 ring-1 ring-blue-200",
    dot: "bg-blue-600 text-white",
    label: "text-blue-700",
    chip: "bg-blue-100 text-blue-800",
  },
  pending: {
    card: "border-slate-200 bg-slate-50/60",
    dot: "bg-white text-slate-500 ring-1 ring-slate-300",
    label: "text-slate-500",
    chip: "bg-slate-100 text-slate-600",
  },
};

const milestoneLabels: Record<MilestoneState, string> = {
  complete: "Complete",
  current: "Current",
  pending: "Pending",
};

function InfoRow({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-2.5">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="min-w-0 text-xs leading-5 text-slate-800">
        <span className="font-semibold">{value}</span>
        {detail ? (
          <span className="mt-0.5 block text-[11px] font-normal text-slate-500">
            {detail}
          </span>
        ) : null}
      </dd>
    </div>
  );
}

export default function ShipmentVisibilityView() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 text-slate-900">
      <PageIntro
        headingId="shipment-visibility-heading"
        eyebrow="Shipment visibility"
        title="Shipment Visibility"
        description={`Follow simulated shipment ${shipmentDetails.id} — ${formatNumber(
          shipmentDetails.quantity,
        )} ${shipmentDetails.product} moving by ${shipmentDetails.transportation.toLowerCase()} from ${shipmentDetails.supplierLocation} to ${shipmentDetails.destination}. This is a portfolio prototype, not live tracking.`}
        badgeLabel="Simulated scenario"
        note="No GPS, carrier feed, or real-time border data"
      />

      <section
        aria-label="Shipment summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Shipment ID"
          value={shipmentDetails.id}
          description="Portfolio prototype record"
          detail="Simulated · not live"
          tone="maroon"
        />
        <MetricCard
          label="Quantity"
          value={`${formatNumber(shipmentDetails.quantity)} units`}
          description={shipmentDetails.product}
          detail={`${formatUsd(shipmentDetails.merchandiseValueUsd)} merchandise value`}
          tone="sky"
        />
        <MetricCard
          label="Primary route"
          value="SLP → Laredo"
          description="Mexican Highway 57 · Nuevo Laredo"
          detail={`${shipmentDetails.transportation} · ${shipmentDetails.transitWindow}`}
          tone="amber"
        />
        <MetricCard
          label="Simulated status"
          value={shipmentDetails.statusLabel}
          description={shipmentDetails.statusDetail}
          detail={`${truckProgressPercent}% of planned route`}
          tone="emerald"
        />
      </section>

      <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <StateBadge state="Simulated" />
          <StateBadge state="Not live" />
          <p className="text-sm font-semibold text-sky-900">
            All tracking information on this page is simulated.
          </p>
        </div>
        <p className="mt-2 text-xs leading-5 text-sky-800">
          {simulatedShipmentStatus.detail} {shipmentDetails.id} is a portfolio
          prototype, not a real shipment, and the truck position is a fixed mock
          coordinate rather than a GPS reading.
        </p>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <section
          aria-labelledby="shipment-route-map-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">
                Interactive route
              </p>
              <h3
                id="shipment-route-map-heading"
                className="mt-1 text-base font-semibold tracking-tight text-slate-950"
              >
                San Luis Potosí → Nuevo Laredo → Laredo, Texas
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Select a marker or the truck for details. Drag to pan, use the
                controls to zoom, or fit the full route.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StateBadge state="Simulated" />
              <StateBadge state="Not live" />
            </div>
          </div>

          <div className="mt-4">
            <ShipmentRouteMap />
          </div>

          <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">
            <p>
              The blue line is a simplified visual approximation of Mexican
              Highway 57 and the Monterrey corridor, not a navigation route.
              Nuevo Laredo and Laredo are only a few kilometres apart, so their
              markers are offset with dashed leader lines for readability.
            </p>
            <p>
              Map tiles use the CARTO Voyager basemap with OpenStreetMap data.
              No live vehicle, carrier, customs, or border-wait feed is
              connected.
            </p>
          </div>
        </section>

        <aside
          aria-labelledby="shipment-info-heading"
          className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Shipment information
              </p>
              <h3
                id="shipment-info-heading"
                className="mt-1 text-2xl font-semibold tracking-tight text-slate-950"
              >
                {shipmentDetails.id}
              </h3>
            </div>
            <StateBadge state="Simulated" />
          </div>

          <div className="mt-4 rounded-lg border border-sky-200 bg-sky-50 p-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-500 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-600" />
              </span>
              <p className="text-xs font-bold uppercase tracking-wide text-sky-800">
                {shipmentDetails.statusLabel}
              </p>
              <StateBadge state="Simulated" />
            </div>
            <p className="mt-1 text-sm font-semibold text-sky-950">
              {shipmentDetails.statusDetail}
            </p>

            <div className="mt-3">
              <div className="flex items-center justify-between text-[10px] font-medium text-sky-800">
                <span>Route progress</span>
                <span>{truckProgressPercent}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-sky-200/80">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${truckProgressPercent}%` }}
                />
              </div>
              <p className="mt-1.5 text-[10px] leading-4 text-sky-700">
                Position is fixed mock data, not a live GPS reading.
              </p>
            </div>
          </div>

          <dl className="mt-3 divide-y divide-slate-100">
            <InfoRow
              label="Product"
              value={shipmentDetails.product}
              detail="Automotive component"
            />
            <InfoRow
              label="Supplier"
              value={shipmentDetails.supplier}
              detail={shipmentDetails.supplierLocation}
            />
            <InfoRow
              label="Backup supplier"
              value={shipmentDetails.backupSupplier}
              detail={shipmentDetails.backupSupplierLocation}
            />
            <InfoRow
              label="Quantity"
              value={`${formatNumber(shipmentDetails.quantity)} units`}
              detail={`${formatUsd(shipmentDetails.merchandiseValueUsd)} merchandise value`}
            />
            <InfoRow
              label="Transport"
              value={shipmentDetails.transportation}
              detail={shipmentDetails.transitWindow}
            />
            <InfoRow
              label="Estimated arrival"
              value={shipmentDetails.estimatedArrival}
              detail={shipmentDetails.estimatedArrivalNote}
            />
            <InfoRow
              label="Destination"
              value={shipmentDetails.destination}
              detail="Planned DAP delivery point"
            />
          </dl>

          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">
            This information panel presents simulated shipment data. It does not
            claim the shipment exists, has been dispatched, or is being tracked.
          </p>
        </aside>
      </div>

      <ChartCard
        title="Shipment milestone timeline"
        description="The current milestone is highlighted. All milestone states are simulated for the prototype."
        footer="No carrier event, customs record, timestamp, or proof of delivery is connected to this timeline."
      >
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {shipmentMilestones.map((milestone, index) => {
            const styles = milestoneStyles[milestone.state];
            const isCurrent = milestone.state === "current";

            return (
              <li
                key={milestone.id}
                aria-current={isCurrent ? "step" : undefined}
                className={`min-w-0 rounded-lg border p-3 ${styles.card}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${styles.dot}`}
                  >
                    {milestone.state === "complete" ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-3 w-3"
                        aria-hidden="true"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    ) : isCurrent ? (
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
                      </span>
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${styles.chip}`}
                  >
                    {milestoneLabels[milestone.state]}
                  </span>
                </div>

                <h4 className="mt-2 text-xs font-semibold leading-4 text-slate-950">
                  {milestone.title}
                </h4>
                <p className={`mt-1 text-[10px] font-medium ${styles.label}`}>
                  {milestone.location}
                </p>
                <p className="mt-1.5 text-[10px] leading-4 text-slate-600">
                  {milestone.detail}
                </p>
              </li>
            );
          })}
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
        Prototype only. The shipment status, map position, route progress,
        milestones, and risk notes are simulated or illustrative. This page does
        not claim live GPS, real-time tracking, verified border data, customs
        clearance, or confirmed delivery.
      </footer>
    </div>
  );
}
