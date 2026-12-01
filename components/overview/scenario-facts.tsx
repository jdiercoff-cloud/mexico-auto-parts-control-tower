import { scenarioFacts } from "@/data/business-scenario";
import ChartCard from "./chart-card";

export default function ScenarioFacts() {
  return (
    <ChartCard
      title="Scenario definition"
      description="The supplied assumptions that define this shipment."
      footer="These are planning inputs, not live shipment records or confirmed customs outcomes."
    >
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {scenarioFacts.map((fact) => (
          <div
            key={fact.id}
            className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-3"
          >
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              {fact.label}
            </dt>
            <dd className="mt-1 break-words text-sm font-semibold text-slate-950">
              {fact.value}
            </dd>
            <p className="mt-1 text-[11px] leading-4 text-slate-500">
              {fact.detail}
            </p>
          </div>
        ))}
      </dl>
    </ChartCard>
  );
}
