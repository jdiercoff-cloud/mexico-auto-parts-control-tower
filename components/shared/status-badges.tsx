export type ScenarioState =
  | "Provided"
  | "Working assumption"
  | "Requires verification"
  | "Simulated"
  | "Illustrative"
  | "Not live"
  | "Planned"
  | "Pending"
  | "Mixed data";

const stateStyles: Record<ScenarioState, string> = {
  Provided: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "Working assumption": "bg-amber-50 text-amber-700 ring-amber-200",
  "Requires verification": "bg-amber-50 text-amber-700 ring-amber-200",
  Simulated: "bg-sky-50 text-sky-700 ring-sky-200",
  Illustrative: "bg-violet-50 text-violet-700 ring-violet-200",
  "Not live": "bg-slate-100 text-slate-700 ring-slate-200",
  Planned: "bg-sky-50 text-sky-700 ring-sky-200",
  Pending: "bg-slate-100 text-slate-700 ring-slate-200",
  "Mixed data": "bg-indigo-50 text-indigo-700 ring-indigo-200",
};

export function StateBadge({ state }: { state: ScenarioState }) {
  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${stateStyles[state]}`}
    >
      {state}
    </span>
  );
}

