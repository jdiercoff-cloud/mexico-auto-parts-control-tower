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
import { costInputs } from "@/data/business-scenario";
import { formatUsd } from "@/lib/format";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  fontSize: 12,
};

export default function CostInputsChart() {
  const logisticsInputs = costInputs.filter(
    (input) => input.classification === "Logistics input",
  );
  const chartData = logisticsInputs.map((input, index) => ({
    id: input.id,
    label: input.id === "freight" ? "Freight" : "Customs",
    valueUsd: input.valueUsd,
    color: index === 0 ? "#6f0a18" : "#d97706",
  }));
  const maxValue = Math.max(...chartData.map((item) => item.valueUsd), 0);
  const axisMax = Math.max(1_000, Math.ceil((maxValue * 1.15) / 500) * 500);

  return (
    <div>
      <div
        className="h-56 w-full"
        role="img"
        aria-label="Provided logistics cost estimates: freight and customs coordination"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 4, right: 20, bottom: 0, left: 0 }}
          >
            <CartesianGrid
              horizontal={false}
              stroke="#e2e8f0"
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              domain={[0, axisMax]}
              tickFormatter={(value: number) => `$${value.toLocaleString()}`}
              tick={{ fill: "#64748b", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={68}
              tick={{ fill: "#334155", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: "#f1f5f9" }}
              formatter={(value) => formatUsd(Number(value))}
            />
            <Bar
              dataKey="valueUsd"
              name="Provided estimate"
              radius={[0, 5, 5, 0]}
              barSize={18}
            >
              {chartData.map((entry) => (
                <Cell key={entry.id} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-3 font-semibold">Known input</th>
              <th className="py-2 pr-3 text-right font-semibold">Value</th>
              <th className="py-2 pr-3 font-semibold">Classification</th>
              <th className="py-2 text-right font-semibold">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {costInputs.map((input) => (
              <tr key={input.id}>
                <td className="py-2 pr-3 font-medium text-slate-800">
                  {input.label}
                </td>
                <td className="py-2 pr-3 text-right text-slate-700">
                  {formatUsd(input.valueUsd)}
                </td>
                <td className="py-2 pr-3 text-slate-600">
                  {input.classification}
                </td>
                <td className="py-2 text-right text-slate-500">{input.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
