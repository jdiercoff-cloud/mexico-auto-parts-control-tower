import ShipmentExplorer from "@/components/dashboard/shipment-explorer";
import type { Shipment } from "@/data/shipments";
import {
  getExecutiveOverviewMetrics,
  getMexicoRiskSummary,
  getStatusBreakdown,
  getSupplierComparison,
  simulatedMexicoRiskDimensions,
} from "@/data/executive-overview";
import {
  formatCompactUsd,
  formatDays,
  formatNumber,
  formatUsd,
} from "@/lib/format";
import ChartCard from "./chart-card";
import CountryRiskChart from "./country-risk-chart";
import MetricCard from "./metric-card";
import PriorityAlerts from "./priority-alerts";
import RiskSummary from "./risk-summary";
import RouteOverview from "./route-overview";
import SimulatedBadge from "./simulated-badge";
import StatusDistributionChart from "./status-distribution-chart";
import SupplierComparisonChart from "./supplier-comparison-chart";

export default function ExecutiveOverview({
  shipments,
}: {
  shipments: Shipment[];
}) {
  const metrics = getExecutiveOverviewMetrics(shipments);
  const statusData = getStatusBreakdown(shipments);
  const supplierRows = getSupplierComparison(shipments);
  const riskSummary = getMexicoRiskSummary();
  const inTransitCount =
    statusData.find((slice) => slice.status === "In Transit")?.count ?? 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 text-slate-900">
      <section
        aria-labelledby="executive-overview-heading"
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="text-sm font-semibold text-maroon-700">
            Executive overview
          </p>
          <h2
            id="executive-overview-heading"
            className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Cross-border supply chain snapshot
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Every figure below is calculated from fictional local records. No
            real shipment, tariff, security incident, or country-risk data is
            represented.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <SimulatedBadge />
          <p className="text-xs text-slate-500">
            {formatNumber(metrics.trackedShipmentCount)} sample shipments ·
            local data fixture
          </p>
        </div>
      </section>

      <section
        aria-label="Key performance indicators"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Total shipment value"
          value={formatCompactUsd(metrics.totalShipmentValueUsd)}
          description="Declared value across all sample shipments"
          detail={`${formatUsd(metrics.totalShipmentValueUsd)} total`}
          tone="maroon"
        />
        <MetricCard
          label="Units in transit"
          value={formatNumber(metrics.unitsInTransit)}
          description="Units on records marked In Transit"
          detail={`${inTransitCount} In Transit sample records`}
          tone="sky"
        />
        <MetricCard
          label="Estimated transit time"
          value={formatDays(metrics.estimatedTransitDays)}
          description="Average projected transit for active records"
          detail={`${metrics.activeShipmentCount} active sample shipments`}
          tone="amber"
        />
        <MetricCard
          label="Modeled transportation expenditure"
          value={formatCompactUsd(
            metrics.modeledTransportationExpenditureUsd,
          )}
          description="Simulated freight, duty, and handling cost"
          detail="Across all tracked sample records"
          tone="emerald"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-5">
          <ChartCard
            title="Shipment status"
            description="Current condition of the sample records."
            footer="Counts come from the same shipment records shown in the table below."
          >
            <StatusDistributionChart
              data={statusData}
              total={metrics.trackedShipmentCount}
            />
          </ChartCard>
        </div>
        <div className="min-w-0 xl:col-span-7">
          <RouteOverview shipments={shipments} />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <ChartCard
            title="Supplier comparison"
            description="Top suppliers by simulated declared value."
            footer="Red bars mark suppliers attached to at least one high-risk sample record."
          >
            <SupplierComparisonChart suppliers={supplierRows} />
          </ChartCard>
        </div>
        <div className="min-w-0 xl:col-span-5">
          <ChartCard
            title="Mexico country risk"
            description="Simulated index across six operational dimensions."
            footer="The radar and composite score are invented prototype values, not an external rating."
          >
            <div className="space-y-4">
              <CountryRiskChart />
              <RiskSummary
                summary={riskSummary}
                dimensions={simulatedMexicoRiskDimensions}
              />
            </div>
          </ChartCard>
        </div>
      </div>

      <PriorityAlerts shipments={shipments} />

      <section
        id="shipments"
        aria-labelledby="shipments-heading"
        className="border-t border-slate-200 pt-8"
      >
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              id="shipments-heading"
              className="text-xl font-semibold tracking-tight"
            >
              Tracked shipments
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Search, filter, and sort the fictional records behind this
              overview.
            </p>
          </div>
          <SimulatedBadge compact />
        </div>

        <ShipmentExplorer shipments={shipments} />
      </section>

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
        Prototype only. Supplier names, shipment records, financial values,
        route details, alerts, and risk scores are simulated for demonstration
        and must not be used as real-world supply chain data.
      </footer>
    </div>
  );
}
