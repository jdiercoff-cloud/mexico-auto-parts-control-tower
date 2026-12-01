"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { simulatedMexicoRiskDimensions } from "@/data/executive-overview";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  fontSize: 12,
};

export default function CountryRiskChart() {
  return (
    <div
      className="h-56 w-full"
      role="img"
      aria-label="Simulated Mexico risk index across security, customs, roads, suppliers, currency, and documentation"
    >
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart
          data={simulatedMexicoRiskDimensions}
          outerRadius="72%"
        >
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="shortLabel"
            tick={{ fill: "#475569", fontSize: 10 }}
          />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Radar
            name="Simulated score"
            dataKey="score"
            stroke="#a51c30"
            fill="#a51c30"
            fillOpacity={0.24}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
