import {
  getPriorityAlerts,
  type AlertSeverity,
} from "@/data/executive-overview";
import type { Shipment } from "@/data/shipments";
import SimulatedBadge from "./simulated-badge";

const severityStyles: Record<
  AlertSeverity,
  { border: string; badge: string; dot: string; text: string }
> = {
  high: {
    border: "border-l-rose-500",
    badge: "bg-rose-50 ring-rose-200",
    dot: "bg-rose-500",
    text: "text-rose-700",
  },
  medium: {
    border: "border-l-amber-500",
    badge: "bg-amber-50 ring-amber-200",
    dot: "bg-amber-500",
    text: "text-amber-700",
  },
  low: {
    border: "border-l-emerald-500",
    badge: "bg-emerald-50 ring-emerald-200",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
  },
};

export default function PriorityAlerts({
  shipments,
}: {
  shipments: Shipment[];
}) {
  const alerts = getPriorityAlerts(shipments);

  return (
    <section id="priority-alerts" aria-labelledby="alerts-heading">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3
            id="alerts-heading"
            className="text-xl font-semibold tracking-tight text-slate-950"
          >
            Priority alerts
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Simulated scenarios that an analyst would review first.
          </p>
        </div>
        <SimulatedBadge />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {alerts.map((alert) => {
          const styles = severityStyles[alert.severity];

          return (
            <article
              key={alert.id}
              className={`flex flex-col rounded-xl border border-l-4 border-slate-200 bg-white p-4 shadow-sm ${styles.border}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${styles.badge} ${styles.text}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${styles.dot}`}
                  />
                  {alert.severity}
                </span>
                <span className="text-[10px] font-semibold tracking-wide text-slate-400">
                  SIM
                </span>
              </div>

              <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {alert.category}
              </p>
              <h4 className="mt-1 text-sm font-semibold leading-5 text-slate-950">
                {alert.title}
              </h4>
              <p className="mt-2 flex-1 text-xs leading-5 text-slate-600">
                {alert.description}
              </p>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-xs font-semibold text-slate-900">
                  {alert.metric}
                </span>
                <span className={`text-[11px] font-medium ${styles.text}`}>
                  {alert.action}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
