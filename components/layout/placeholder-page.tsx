interface PlaceholderPageProps {
  title: string;
  description: string;
  path: string;
  plannedFeatures: string[];
}

export default function PlaceholderPage({
  title,
  description,
  path,
  plannedFeatures,
}: PlaceholderPageProps) {
  return (
    <section className="mx-auto w-full max-w-7xl">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-maroon-500" />
            <p className="text-xs font-semibold uppercase tracking-widest text-maroon-700">
              Planned module
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600">
            {path}
          </span>
        </div>

        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
          {title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {description}
        </p>

        <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5">
          <p className="text-sm font-medium text-slate-900">
            Planned for this workspace
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {plannedFeatures.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2 text-sm text-slate-600"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 text-xs text-slate-500">
          This page is a navigation placeholder. Its dashboard content will be
          built in a later stage.
        </p>
      </div>
    </section>
  );
}
