import type { ReactNode } from "react";

const impactStyles = {
  High: "bg-rose-50 text-rose-700 ring-rose-200",
  Medium: "bg-amber-50 text-amber-700 ring-amber-200",
  Low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
} as const;

export function ImpactBadge({ level }: { level: keyof typeof impactStyles }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${impactStyles[level]}`}
    >
      {level} potential impact
    </span>
  );
}

export function NewsMeta({ children }: { children: ReactNode }) {
  return <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">{children}</div>;
}
