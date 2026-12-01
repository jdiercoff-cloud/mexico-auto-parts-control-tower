"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { isNavItemActive, navItems } from "./navigation";
import Sidebar from "./sidebar";
import TopBar from "./topbar";

export default function DashboardShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const activeItem =
    navItems.find((item) => isNavItemActive(item.href, pathname)) ?? navItems[0];

  useEffect(() => {
    function closeSidebar() {
      setSidebarOpen(false);
    }

    window.addEventListener("popstate", closeSidebar);
    return () => window.removeEventListener("popstate", closeSidebar);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      ) : null}

      <aside
        id="dashboard-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-72 shrink-0 transform transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar
          currentPath={pathname}
          onNavigate={() => setSidebarOpen(false)}
        />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <TopBar
          title={activeItem.label}
          menuOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
