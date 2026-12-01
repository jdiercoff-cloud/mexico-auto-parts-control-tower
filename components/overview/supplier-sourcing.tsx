import { supplierAssumptions } from "@/data/business-scenario";
import ScenarioBadge from "./scenario-badge";

const roleStyles = {
  Primary: {
    wrapper: "border-maroon-200 bg-maroon-50/40",
    badge: "bg-maroon-800 text-white",
    label: "text-maroon-700",
  },
  Backup: {
    wrapper: "border-slate-200 bg-slate-50",
    badge: "bg-slate-200 text-slate-700",
    label: "text-slate-600",
  },
};

export default function SupplierSourcing() {
  return (
    <section className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Supplier sourcing plan
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-slate-950">
            Primary and backup sourcing
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Only the two suppliers named in the project brief are shown.
          </p>
        </div>
        <ScenarioBadge compact label="Provided assumptions" />
      </div>

      <div className="mt-5 grid flex-1 gap-4 md:grid-cols-2">
        {supplierAssumptions.map((supplier) => {
          const styles = roleStyles[supplier.role];

          return (
            <article
              key={supplier.id}
              className={`flex h-full min-w-0 flex-col rounded-lg border p-4 ${styles.wrapper}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${styles.badge}`}
                >
                  {supplier.role}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {supplier.location}
                </span>
              </div>

              <h4 className="mt-3 break-words text-sm font-semibold leading-5 text-slate-950">
                {supplier.name}
              </h4>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {supplier.roleDetail}
              </p>

              <div className="mt-4 flex-1 space-y-3 border-t border-slate-200 pt-3">
                <div>
                  <p
                    className={`text-[10px] font-semibold uppercase tracking-wide ${styles.label}`}
                  >
                    Provided
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-slate-600">
                    {supplier.provided}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                    Open item
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-slate-600">
                    {supplier.openItem}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">
        The backup supplier is shown as a contingency source only. No alternate
        price, route, or transit estimate is published.
      </p>
    </section>
  );
}
