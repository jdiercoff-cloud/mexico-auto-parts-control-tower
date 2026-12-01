import {
  routeStages,
  shipmentAssumption,
  supplierAssumptions,
} from "@/data/business-scenario";
import ScenarioBadge from "./scenario-badge";

const toneStyles = {
  maroon: { bubble: "bg-maroon-800", label: "text-maroon-700" },
  sky: { bubble: "bg-sky-600", label: "text-sky-700" },
  amber: { bubble: "bg-amber-500", label: "text-amber-700" },
  emerald: { bubble: "bg-emerald-600", label: "text-emerald-700" },
};

export default function RouteOverview() {
  const primarySupplier = supplierAssumptions.find(
    (supplier) => supplier.role === "Primary",
  );

  return (
    <section className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Planned primary route
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-slate-950">
            San Luis Potosí to Laredo, Texas
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {primarySupplier?.name ?? "Primary supplier"} ·{" "}
            {shipmentAssumption.transportMode} ·{" "}
            {shipmentAssumption.transitMinDays}–
            {shipmentAssumption.transitMaxDays} days
          </p>
        </div>
        <ScenarioBadge compact label="Planned route" />
      </div>

      <div className="relative mt-6 flex-1">
        <div className="absolute left-4 right-4 top-4 hidden h-px bg-slate-200 sm:block" />
        <ol className="relative z-10 grid gap-3 sm:grid-cols-4">
          {routeStages.map((stage, index) => {
            const styles = toneStyles[stage.tone];

            return (
              <li
                key={stage.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${styles.bubble}`}
                    aria-hidden="true"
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
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-4 text-slate-500">
          {shipmentAssumption.incoterm}. No live position, border wait time, or
          carrier milestone is represented.
        </p>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
          4 planned stages
        </span>
      </div>
    </section>
  );
}
