import type { Shipment } from "@/data/shipments";
import { RiskBadge, StatusBadge } from "./badges";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatEta(eta: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eta)) {
    return eta;
  }

  return dateFormatter.format(new Date(`${eta}T12:00:00Z`));
}

export default function ShipmentTable({
  shipments,
}: {
  shipments: Shipment[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse text-left text-sm">
          <caption className="sr-only">
            Automotive parts shipments moving from Mexico into the United States
          </caption>
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Part
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Supplier
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Origin
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                U.S. destination
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Crossing
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                ETA
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Risk
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shipments.map((shipment) => (
              <tr key={shipment.id} className="transition hover:bg-slate-50/70">
                <td className="px-4 py-4 align-top">
                  <span className="block font-medium text-slate-900">
                    {shipment.partName}
                  </span>
                  <span className="mt-1 block font-mono text-xs text-slate-500">
                    {shipment.partNumber} · {shipment.id}
                  </span>
                </td>
                <td className="px-4 py-4 align-top text-slate-700">
                  {shipment.supplier}
                </td>
                <td className="px-4 py-4 align-top text-slate-700">
                  {shipment.origin}
                </td>
                <td className="px-4 py-4 align-top text-slate-700">
                  {shipment.destination}
                </td>
                <td className="px-4 py-4 align-top text-slate-700">
                  {shipment.crossing}
                </td>
                <td className="whitespace-nowrap px-4 py-4 align-top text-slate-700">
                  {formatEta(shipment.eta)}
                </td>
                <td className="px-4 py-4 align-top">
                  <StatusBadge status={shipment.status} />
                </td>
                <td className="px-4 py-4 align-top">
                  <RiskBadge risk={shipment.risk} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
