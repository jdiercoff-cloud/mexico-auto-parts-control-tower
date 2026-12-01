import { backupRationale } from "@/data/supplier-management";
import ChartCard from "@/components/overview/chart-card";

export default function BackupSupplierRationale() {
  return (
    <ChartCard
      title="Why a backup supplier matters"
      description="Supply chain continuity rationale for the named backup source."
      footer="This explains the role of a backup supplier in the scenario. It does not confirm capacity, pricing, or readiness."
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {backupRationale.map((item, index) => (
          <article
            key={item.id}
            className="min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 p-3"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-maroon-800 text-[11px] font-semibold text-white">
                {index + 1}
              </span>
              <h4 className="min-w-0 text-sm font-semibold leading-5 text-slate-950">
                {item.title}
              </h4>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-600">
              {item.detail}
            </p>
          </article>
        ))}
      </div>
    </ChartCard>
  );
}
