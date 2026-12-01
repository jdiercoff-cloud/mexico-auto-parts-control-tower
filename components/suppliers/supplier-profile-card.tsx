import type { SupplierProfile } from "@/data/supplier-management";
import { RoleBadge } from "./supplier-badges";

export default function SupplierProfileCard({
  supplier,
}: {
  supplier: SupplierProfile;
}) {
  const isPrimary = supplier.role === "Primary";

  return (
    <article
      className={`flex h-full min-w-0 flex-col rounded-xl border bg-white p-5 shadow-sm ${
        isPrimary ? "border-maroon-200" : "border-slate-200"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <RoleBadge role={supplier.role} />
        <span className="text-[11px] font-medium text-slate-500">
          {supplier.location}
        </span>
      </div>

      <h3 className="mt-4 break-words text-lg font-semibold tracking-tight text-slate-950">
        {supplier.name}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {supplier.roleDetail}
      </p>

      <div className="mt-5 flex-1 space-y-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Supplied in project brief
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            {supplier.provided}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Not yet supplied
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            {supplier.openItem}
          </p>
        </div>
      </div>

      <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-4 text-slate-500">
        Prototype profile. Readiness and qualification require verification.
      </p>
    </article>
  );
}
