import {
  dataBoundaries,
  reviewItems,
  type ReviewPriority,
} from "@/data/business-scenario";
import ScenarioBadge from "./scenario-badge";

const priorityStyles: Record<
  ReviewPriority,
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

export default function DecisionGates() {
  return (
    <section
      id="decision-gates"
      aria-labelledby="decision-gates-heading"
      className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Analyst review
          </p>
          <h3
            id="decision-gates-heading"
            className="mt-1 text-base font-semibold tracking-tight text-slate-950"
          >
            Decision gates & data boundaries
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Items that must remain open until the supply chain data is verified.
          </p>
        </div>
        <ScenarioBadge compact label="Not live" />
      </div>

      <div className="mt-5 grid flex-1 gap-4 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-7">
          {reviewItems.map((item) => {
            const styles = priorityStyles[item.priority];

            return (
              <article
                key={item.id}
                className={`rounded-lg border border-l-4 border-slate-200 bg-slate-50/60 p-3 ${styles.border}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${styles.badge} ${styles.text}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${styles.dot}`}
                    />
                    {item.priority} priority
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {item.category}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-semibold leading-5 text-slate-950">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  {item.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2">
                  <span className="text-[11px] font-semibold text-slate-800">
                    {item.metric}
                  </span>
                  <span className={`text-[11px] font-medium ${styles.text}`}>
                    {item.action}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-3 xl:col-span-5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            What this page does not show
          </p>
          <dl className="mt-3 space-y-3">
            {dataBoundaries.map((boundary) => (
              <div
                key={boundary.id}
                className="border-b border-slate-200 pb-3 last:border-b-0 last:pb-0"
              >
                <dt className="text-[11px] font-medium text-slate-500">
                  {boundary.label}
                </dt>
                <dd className="mt-0.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-950">
                    {boundary.value}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                    {boundary.state}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
