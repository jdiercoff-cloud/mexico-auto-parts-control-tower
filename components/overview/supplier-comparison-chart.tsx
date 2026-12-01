"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SupplierComparisonRow } from "@/data/executive-overview";
import { formatNumber, formatUsd } from "@/lib/format";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  fontSize: 12,
};

export default function SupplierComparisonChart({
  suppliers,
}: {
  suppliers: SupplierComparisonRow[];
}) {
  const rows = suppliers.slice(0, 6);
  const chartData = rows.map((row) => ({
    name: row.shortName,
    valueK: Math.round(row.valueUsd / 1000),
    highRisk: row.highRiskCount > 0,
  }));
  const maxValueK = Math.max(...chartData.map((slice) => slice.valueK), 0);
  const axisMax = Math.max(50, Math.ceil((maxValueK * 1.1) / 50) * 50);

  return (
    <div>
      <div
        className="h-64 w-full"
        role="img"
        aria-label="Simulated declared value by supplier, shown in thousands of U.S. dollars"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 4, right: 16, bottom: 0, left: 0 }}
          >
            <CartesianGrid
              horizontal={false}
              stroke="#e2e8f0"
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              domain={[0, axisMax]}
              tickFormatter={(value) => `$${value}k`}
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={116}
              tick={{ fill: "#334155", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: "#f1f5f9" }}
            />
            <Bar
              dataKey="valueK"
              name="Simulated declared value ($K)"
              radius={[0, 5, 5, 0]}
              barSize={16}
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.highRisk ? "#dc2626" : "#a51c30"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-maroon-500" />
          Standard sample
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-600" />
          High-risk sample
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-3 font-semibold">Supplier</th>
              <th className="py-2 pr-3 text-right font-semibold">Value</th>
              <th className="py-2 pr-3 text-right font-semibold">Units</th>
              <th className="py-2 pr-3 text-right font-semibold">Transit</th>
              <th className="py-2 text-right font-semibold">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.supplier}>
                <td className="py-2 pr-3 font-medium text-slate-800">
                  {row.shortName}
                </td>
                <td className="py-2 pr-3 text-right text-slate-700">
                  {formatUsd(row.valueUsd)}
                </td>
                <td className="py-2 pr-3 text-right text-slate-700">
                  {formatNumber(row.units)}
                </td>
                <td className="py-2 pr-3 text-right text-slate-700">
                  {row.averageProjectedTransitDays.toFixed(1)}d
                </td>
                <td className="py-2 text-right">
                  {row.highRiskCount > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 font-medium text-rose-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                      High
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Standard
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
