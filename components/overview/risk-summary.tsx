import type {
  CountryRiskDimension,
  CountryRiskSummary,
} from "@/data/executive-overview";

interface RiskSummaryProps {
  summary: CountryRiskSummary;
  dimensions: CountryRiskDimension[];
}

const bandStyles: Record<CountryRiskSummary["band"], string> = {
  High: "bg-rose-50 text-rose-700 ring-rose-200",
  Elevated: "bg-amber-50 text-amber-700 ring-amber-200",
  Moderate: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export default function RiskSummary({
  summary,
  dimensions,
}: RiskSummaryProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Composite simulated score
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
            {summary.score}
            <span className="text-sm font-medium text-slate-500">/100</span>
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${bandStyles[summary.band]}`}
        >
          {summary.band}
        </span>
      </div>

      <ul className="space-y-2.5">
        {dimensions.map((dimension) => {
          const barColor =
            dimension.score >= 70
              ? "bg-rose-500"
              : dimension.score >= 50
                ? "bg-amber-500"
                : "bg-emerald-500";
          const labelColor =
            dimension.score >= 70
              ? "text-rose-700"
              : dimension.score >= 50
                ? "text-amber-700"
                : "text-emerald-700";

          return (
            <li key={dimension.id}>
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <span className="font-medium text-slate-600">
                  {dimension.label}
                </span>
                <span className={`font-semibold ${labelColor}`}>
                  {dimension.score}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${barColor}`}
                  style={{ width: `${dimension.score}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <p className="border-t border-slate-100 pt-3 text-[11px] leading-4 text-slate-500">
        These invented indices are for layout demonstration only. They are not
        a real-world country-risk assessment.
      </p>
    </div>
  );
}
