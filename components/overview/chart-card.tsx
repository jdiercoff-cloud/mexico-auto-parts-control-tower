import type { ReactNode } from "react";
import SimulatedBadge from "./simulated-badge";

interface ChartCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export default function ChartCard({
  title,
  description,
  children,
  footer,
  className = "",
}: ChartCardProps) {
  return (
    <section
      className={`flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold tracking-tight text-slate-950">
            {title}
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        </div>
        <SimulatedBadge compact />
      </div>

      <div className="mt-5 flex-1">{children}</div>

      {footer ? (
        <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
