"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { StatusSlice } from "@/data/executive-overview";
import type { ShipmentStatus } from "@/data/shipments";
import { formatNumber } from "@/lib/format";

const statusColors: Record<ShipmentStatus, string> = {
  "Planning scenario": "#64748b",
  "At Border": "#4f46e5",
  Delayed: "#d97706",
  Delivered: "#059669",
};

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  fontSize: 12,
};

export default function StatusDistributionChart({
  data,
  total,
}: {
  data: StatusSlice[];
  total: number;
}) {
  const chartData = data.map((slice) => ({
    name: slice.status,
    value: slice.count,
    color: statusColors[slice.status],
  }));

  const ariaLabel = chartData
    .map((slice) => `${slice.name}: ${slice.value}`)
    .join(", ");

  return (
    <div>
      <div
        className="relative h-60 w-full"
        role="img"
        aria-label={`Simulated shipment status distribution. ${ariaLabel}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="58%"
              outerRadius="82%"
              paddingAngle={2}
              stroke="none"
            >
              {chartData.map((slice) => (
                <Cell key={slice.name} fill={slice.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold tracking-tight text-slate-950">
            {formatNumber(total)}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            shipments
          </span>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-2">
        {chartData.map((slice) => (
          <li
            key={slice.name}
            className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-2"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: slice.color }}
            />
            <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-600">
              {slice.name}
            </span>
            <span className="text-xs font-semibold text-slate-900">
              {slice.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
