import {
  supplierComparisonRows,
  supplierProfiles,
} from "@/data/supplier-management";
import { VerificationBadge } from "./supplier-badges";

export default function SupplierComparisonTable() {
  const primary = supplierProfiles.find((item) => item.role === "Primary");
  const backup = supplierProfiles.find((item) => item.role === "Backup");

  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <caption className="sr-only">
          Comparison of the primary and backup suppliers in the brake-hose
          fitting scenario
        </caption>
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              Attribute
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              {primary?.name ?? "Primary supplier"}
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              {backup?.name ?? "Backup supplier"}
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {supplierComparisonRows.map((row) => (
            <tr key={row.id}>
              <th
                scope="row"
                className="px-4 py-3 align-top font-medium text-slate-700"
              >
                {row.label}
              </th>
              <td className="px-4 py-3 align-top text-slate-700">
                {row.primary}
              </td>
              <td className="px-4 py-3 align-top text-slate-700">
                {row.backup}
              </td>
              <td className="px-4 py-3 align-top">
                <VerificationBadge state={row.state} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
