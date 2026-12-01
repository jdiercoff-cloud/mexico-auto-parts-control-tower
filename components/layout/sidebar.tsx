import Link from "next/link";
import NavIcon from "./nav-icon";
import { isNavItemActive, navItems } from "./navigation";

interface SidebarProps {
  currentPath: string;
  onNavigate: () => void;
}

export default function Sidebar({ currentPath, onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-navy-950 text-white">
      <div className="h-1 shrink-0 bg-maroon-500" />

      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-maroon-800 text-sm font-bold text-white">
          CT
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Control Tower</p>
          <p className="truncate text-[11px] text-slate-400">
            Mexico to United States
          </p>
        </div>
      </div>

      <nav aria-label="Main navigation" className="mt-6 px-3">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>
        <ul className="mt-3 space-y-1">
          {navItems.map((item) => {
            const active = isNavItemActive(item.href, currentPath);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-maroon-800 text-white shadow-sm"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span
                    className={
                      active
                        ? "text-maroon-300"
                        : "text-slate-400 group-hover:text-slate-200"
                    }
                  >
                    <NavIcon name={item.icon} />
                  </span>
                  <span className="truncate">{item.label}</span>
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-maroon-300"
                    />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto border-t border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-maroon-900 text-xs font-semibold text-white">
            SC
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-200">
              Supply Chain Ops
            </p>
            <p className="truncate text-[11px] text-slate-500">
              Analyst workspace
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
