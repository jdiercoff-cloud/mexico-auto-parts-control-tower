type MetricTone = "maroon" | "sky" | "amber" | "emerald";

interface MetricCardProps {
  label: string;
  value: string;
  description: string;
  detail: string;
  tone: MetricTone;
}

const toneStyles: Record<
  MetricTone,
  { bar: string; dot: string; detail: string }
> = {
  maroon: {
    bar: "bg-maroon-500",
    dot: "bg-maroon-500",
    detail: "text-maroon-700",
  },
  sky: { bar: "bg-sky-500", dot: "bg-sky-500", detail: "text-sky-700" },
  amber: {
    bar: "bg-amber-500",
    dot: "bg-amber-500",
    detail: "text-amber-700",
  },
  emerald: {
    bar: "bg-emerald-500",
    dot: "bg-emerald-500",
    detail: "text-emerald-700",
  },
};

export default function MetricCard({
  label,
  value,
  description,
  detail,
  tone,
}: MetricCardProps) {
  const styles = toneStyles[tone];

  return (
    <article className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`absolute inset-x-0 top-0 h-1 ${styles.bar}`} />
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <span
          aria-hidden="true"
          className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${styles.dot}`}
        />
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-600">{description}</p>
      <p
        className={`mt-4 border-t border-slate-100 pt-3 text-[11px] font-medium ${styles.detail}`}
      >
        {detail}
      </p>
    </article>
  );
}
