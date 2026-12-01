import type { SupplierRole } from "@/data/business-scenario";
import type { VerificationState } from "@/data/supplier-management";

const roleStyles: Record<SupplierRole, string> = {
  Primary: "bg-maroon-800 text-white",
  Backup: "bg-slate-200 text-slate-700",
};

const verificationStyles: Record<VerificationState, string> = {
  Provided: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "Requires verification":
    "bg-amber-50 text-amber-700 ring-amber-200",
};

export function RoleBadge({ role }: { role: SupplierRole }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${roleStyles[role]}`}
    >
      {role}
    </span>
  );
}

export function VerificationBadge({ state }: { state: VerificationState }) {
  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${verificationStyles[state]}`}
    >
      {state}
    </span>
  );
}
