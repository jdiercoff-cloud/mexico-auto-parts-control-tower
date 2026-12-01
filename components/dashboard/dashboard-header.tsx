export default function DashboardHeader() {
  return (
    <header className="border-b border-slate-800 bg-slate-950 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"
              />
              <path strokeLinecap="round" d="m3 7.5 9 4.5 9-4.5M12 12v9" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
              Control tower
            </p>
            <h1 className="text-lg font-semibold sm:text-xl">
              Mexico Automotive Supply Chain
            </h1>
          </div>
        </div>

        <nav aria-label="Dashboard sections" className="flex flex-wrap items-center gap-2 text-sm">
          <a
            href="#overview"
            className="rounded-md bg-white/10 px-3 py-1.5 font-medium text-white"
          >
            Overview
          </a>
          <a
            href="#shipments"
            className="rounded-md px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            Shipments
          </a>
          <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200">
            Sample data
          </span>
        </nav>
      </div>
    </header>
  );
}
