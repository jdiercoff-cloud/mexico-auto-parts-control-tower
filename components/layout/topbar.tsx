interface TopBarProps {
  title: string;
  menuOpen: boolean;
  onMenuClick: () => void;
}

export default function TopBar({
  title,
  menuOpen,
  onMenuClick,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        aria-controls="dashboard-sidebar"
        aria-expanded={menuOpen}
        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-maroon-500 lg:hidden"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          Mexico to United States
        </p>
        <h1 className="truncate text-base font-semibold text-slate-950 sm:text-lg">
          {title}
        </h1>
      </div>

      <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 md:flex">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        Sample data active
      </div>

      <div
        className="ml-1 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon-900 text-xs font-semibold text-white sm:flex"
        aria-label="Supply chain analyst"
      >
        SC
      </div>
    </header>
  );
}
