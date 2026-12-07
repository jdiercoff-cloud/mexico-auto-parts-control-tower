import { Suspense } from "react";
import {
  productAssumption,
  shipmentAssumption,
  supplierAssumptions,
} from "@/data/business-scenario";
import { formatNumber, formatUsd } from "@/lib/format";
import ChartCard from "./chart-card";
import CostInputsChart from "./cost-inputs-chart";
import DecisionGates from "./decision-gates";
import LatestNewsIntelligence from "./latest-news-intelligence";
import MetricCard from "./metric-card";
import RouteOverview from "./route-overview";
import ScenarioBadge from "./scenario-badge";
import ScenarioFacts from "./scenario-facts";
import SupplierSourcing from "./supplier-sourcing";
import { RiskIndicatorsExecutiveSummary } from "@/components/country-risk/risk-indicators-section";

export default function ExecutiveOverview() {
  const primarySupplier = supplierAssumptions.find(
    (supplier) => supplier.role === "Primary",
  );
  const backupSupplier = supplierAssumptions.find(
    (supplier) => supplier.role === "Backup",
  );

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
            Brake-hose fitting supply chain
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            One planned shipment from {primarySupplier?.name} in San Luis
            PotosÃ­ to Laredo, Texas. This view uses supplied planning
            assumptions and is not live shipment tracking.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <ScenarioBadge label="Provided assumptions" />
          <p className="text-xs text-slate-500">
            Primary: {primarySupplier?.name} Â· Backup: {backupSupplier?.name}
          </p>
        </div>
      </section>

      <ScenarioFacts />

      <Suspense
        fallback={
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Latest News & Intelligence
            </p>
            <p className="mt-2 text-sm text-slate-600">Loading live news feedâ€¦</p>
          </section>
        }
      >
        <LatestNewsIntelligence />
      </Suspense>

      <section
        aria-label="Key performance indicators"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Merchandise value"
          value={formatUsd(productAssumption.merchandiseValueUsd)}
          description="Value of the planned 25,000-unit order"
          detail={`${formatNumber(productAssumption.quantityUnits)} units Ã— ${formatUsd(productAssumption.unitPriceUsd)}`}
          tone="maroon"
        />
        <MetricCard
          label="Planned quantity"
          value={formatNumber(productAssumption.quantityUnits)}
          description="Automotive brake-hose fittings"
          detail="No delivered or in-transit quantity claimed"
          tone="sky"
        />
        <MetricCard
          label="Estimated transit"
          value={`${shipmentAssumption.transitMinDays}â€“${shipmentAssumption.transitMaxDays} days`}
          description="Supplied planning estimate"
          detail="Direct truck Â· no live ETA"
          tone="amber"
        />
        <MetricCard
          label="Known cost inputs"
          value={`${formatUsd(shipmentAssumption.freightUsd)} + ${formatUsd(shipmentAssumption.customsCoordinationUsd)}`}
          description="Freight plus customs coordination estimates"
          detail="Not a landed-cost total"
          tone="emerald"
        />
      </section>

      <RiskIndicatorsExecutiveSummary />

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <RouteOverview />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <ChartCard
            title="Known logistics inputs"
            description="Provided estimates only; merchandise value is shown separately above."
            footer="Duties, tariffs, taxes, and any unprovided charges are excluded. This is not a final landed-cost calculation."
          >
            <CostInputsChart />
          </ChartCard>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <SupplierSourcing />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <DecisionGates />
        </div>
      </div>

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
        Prototype only. Values are supplied scenario assumptions or open review
        items. This page does not claim live tracking, a final tariff result, a
        landed-cost total, or USMCA eligibility.
      </footer>
    </div>
  );
}


