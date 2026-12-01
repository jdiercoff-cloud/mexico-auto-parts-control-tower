import type { RiskLevel, ShipmentStatus } from "@/data/shipments";

const statusStyles: Record<ShipmentStatus, string> = {
  "Planning scenario": "bg-slate-100 text-slate-700 ring-slate-200",
  "At Border": "bg-indigo-50 text-indigo-700 ring-indigo-200",
  Delayed: "bg-amber-50 text-amber-700 ring-amber-200",
  Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const riskStyles: Record<RiskLevel, string> = {
  "Not assessed": "bg-slate-100 text-slate-700 ring-slate-200",
  Low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Medium: "bg-amber-50 text-amber-700 ring-amber-200",
  High: "bg-rose-50 text-rose-700 ring-rose-200",
};

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${riskStyles[risk]}`}
    >
      {risk}
    </span>
  );
}
