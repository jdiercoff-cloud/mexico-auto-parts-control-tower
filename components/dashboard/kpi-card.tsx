type KpiTone = "sky" | "indigo" | "amber" | "rose";

interface KpiCardProps {
  label: string;
  value: number;
  description: string;
  tone: KpiTone;
}

const toneStyles: Record<KpiTone, { dot: string }> = {
  sky: { dot: "bg-sky-500" },
  indigo: { dot: "bg-indigo-500" },
  amber: { dot: "bg-amber-500" },
  rose: { dot: "bg-rose-500" },
};

export default function KpiCard({
  label,
  value,
  description,
  tone,
}: KpiCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span
          aria-hidden="true"
          className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${toneStyles[tone].dot}`}
        />
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
    </article>
  );
}
