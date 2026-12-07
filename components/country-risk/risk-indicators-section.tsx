"use client";

import { useMemo, useState } from "react";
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
import ChartCard from "@/components/overview/chart-card";
import { StateBadge } from "@/components/shared/status-badges";
import {
  evaluateIndicatorStatus,
  INDICATOR_LAST_REVIEWED,
  INDICATOR_POLICY_NOTE,
  RISK_INDICATORS,
  type DataStatus,
  type IndicatorCategory,
  type IndicatorStatus,
  type RiskIndicator,
} from "@/data/risk-indicators";

const STATUS_STYLES: Record<
  IndicatorStatus,
  { label: string; pill: string; dot: string; border: string; bg: string; chart: string }
> = {
  normal: {
    label: "Normal",
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
    border: "border-emerald-200",
    bg: "bg-emerald-50/50",
    chart: "#059669",
  },
  warning: {
    label: "Warning",
    pill: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
    border: "border-amber-200",
    bg: "bg-amber-50/50",
    chart: "#d97706",
  },
  critical: {
    label: "Critical",
    pill: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
    border: "border-rose-200",
    bg: "bg-rose-50/50",
    chart: "#e11d48",
  },
};

const DATA_STATUS_STYLES: Record<DataStatus, string> = {
  "LIVE DATA": "bg-sky-50 text-sky-700 ring-sky-200",
  "PROJECT-DERIVED DATA": "bg-violet-50 text-violet-700 ring-violet-200",
  "SCENARIO ASSUMPTION": "bg-slate-100 text-slate-700 ring-slate-200",
};

const CATEGORIES: Array<"All" | IndicatorCategory> = [
  "All",
  "Security & Route",
  "Weather & Disruption",
  "Border & Customs",
  "Financial",
  "Supplier Performance",
  "Compliance & Trade",
];

function statusRank(s: IndicatorStatus): number {
  return s === "critical" ? 0 : s === "warning" ? 1 : 2;
}

function TrendArrow({ dir }: { dir?: RiskIndicator["trendDirection"] }) {
  if (!dir || dir === "na") return <span className="text-slate-400">—</span>;
  if (dir === "up") return <span className="text-rose-600" aria-label="Trend up">▲</span>;
  if (dir === "down") return <span className="text-emerald-600" aria-label="Trend down">▼</span>;
  return <span className="text-slate-500" aria-label="Trend flat">▶</span>;
}

function ThresholdBlock({
  t,
  tone,
}: {
  t: RiskIndicator["thresholds"]["normal"];
  tone: "normal" | "warning" | "critical";
}) {
  const toneMap = {
    normal: "border-emerald-200 bg-emerald-50/60",
    warning: "border-amber-200 bg-amber-50/60",
    critical: "border-rose-200 bg-rose-50/60",
  } as const;
  return (
    <div className={`rounded-lg border p-3 ${toneMap[tone]}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-700">
        {t.label} <span className="ml-1 font-mono text-[10px] text-slate-600">{t.cutoff}</span>
      </p>
      <p className="mt-1 text-[11px] leading-4 text-slate-600">{t.meaning}</p>
    </div>
  );
}

function ProtocolBlock({
  p,
  tone,
}: {
  p: RiskIndicator["responseProtocol"]["normal"];
  tone: "normal" | "warning" | "critical";
}) {
  const toneMap = {
    normal: "border-emerald-200 bg-white",
    warning: "border-amber-200 bg-white",
    critical: "border-rose-200 bg-white",
  } as const;
  return (
    <div className={`rounded-lg border p-3 ${toneMap[tone]}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-700">
        {p.status} response
      </p>
      <dl className="mt-2 space-y-1.5 text-[11px] leading-4 text-slate-600">
        <div>
          <dt className="inline font-semibold text-slate-700">Who is notified: </dt>
          <dd className="inline">{p.notify}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">What to investigate: </dt>
          <dd className="inline">{p.investigate}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Action: </dt>
          <dd className="inline">{p.action}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Response time: </dt>
          <dd className="inline">{p.responseTime}</dd>
        </div>
      </dl>
    </div>
  );
}

function IndicatorCard({ indicator }: { indicator: RiskIndicator }) {
  const [open, setOpen] = useState(false);
  const status = evaluateIndicatorStatus(indicator);
  const s = STATUS_STYLES[status];

  return (
    <article className={`rounded-xl border ${s.border} bg-white shadow-sm`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-3 p-4 text-left"
        aria-expanded={open}
        aria-controls={`indicator-${indicator.id}`}
      >
        <span className={`mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full ${s.dot}`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {indicator.category}
              </p>
              <h4 className="mt-1 text-sm font-semibold leading-5 text-slate-950">
                {indicator.name}
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${s.pill}`}>
                {s.label}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                  indicator.classification === "LEADING"
                    ? "bg-indigo-50 text-indigo-700 ring-indigo-200"
                    : "bg-slate-100 text-slate-700 ring-slate-200"
                }`}
              >
                {indicator.classification}
              </span>
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Current value</p>
              <p className="mt-0.5 text-lg font-semibold text-slate-950">
                {indicator.currentValueDisplay}
              </p>
              <p className="text-[10px] text-slate-500">Unit: {indicator.unit}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Source / frequency</p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-700">
                {indicator.source.organization}
              </p>
              <p className="text-[10px] text-slate-500">
                Source updates: {indicator.source.publicationFrequency}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-500">Data status / updated</p>
              <span
                className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${DATA_STATUS_STYLES[indicator.dataStatus]}`}
              >
                {indicator.dataStatus}
              </span>
              <p className="mt-1 text-[10px] text-slate-500">Last updated: {indicator.lastUpdated}</p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              Trend: <TrendArrow dir={indicator.trendDirection} />
              {indicator.trendNote ? <span className="text-slate-400">({indicator.trendNote})</span> : null}
            </span>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <span>Dashboard refresh: {indicator.dashboardRefreshFrequency}</span>
            <span className="ml-auto font-medium text-maroon-700">{open ? "Hide details ▲" : "Show details ▼"}</span>
          </div>
        </div>
      </button>

      {open ? (
        <div id={`indicator-${indicator.id}`} className="border-t border-slate-200 p-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Supply-chain link</p>
                <p className="mt-1 text-xs leading-5 text-slate-600">{indicator.supplyChainLink}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Classification rationale ({indicator.classification})
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600">{indicator.rationale}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Named source</p>
                <p className="mt-1 text-xs font-medium text-slate-800">{indicator.source.name}</p>
                <p className="text-xs text-slate-600">{indicator.source.organization}</p>
                <a
                  href={indicator.source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block break-all text-xs text-maroon-700 underline underline-offset-2 hover:text-maroon-900"
                >
                  {indicator.source.url}
                </a>
                <p className="mt-2 text-[11px] leading-4 text-slate-500">
                  <span className="font-semibold text-slate-600">How source provides info: </span>
                  {indicator.source.accessHow}
                </p>
                <p className="mt-1 text-[11px] leading-4 text-slate-500">
                  <span className="font-semibold text-slate-600">Source publication frequency: </span>
                  {indicator.source.publicationFrequency}
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">Data status note</p>
                <p className="mt-1 text-[11px] leading-4 text-slate-700">{indicator.dataStatusNote}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Three numeric thresholds (project-defined operating thresholds)
                </p>
                <div className="mt-2 space-y-2">
                  <ThresholdBlock t={indicator.thresholds.normal} tone="normal" />
                  <ThresholdBlock t={indicator.thresholds.warning} tone="warning" />
                  <ThresholdBlock t={indicator.thresholds.critical} tone="critical" />
                </div>
                <p className="mt-2 text-[10px] leading-4 text-slate-500">
                  <span className="font-semibold text-slate-600">Threshold basis: </span>
                  {indicator.thresholds.basis}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Response protocol (per threshold)
            </p>
            <div className="mt-2 grid gap-2 lg:grid-cols-3">
              <ProtocolBlock p={indicator.responseProtocol.normal} tone="normal" />
              <ProtocolBlock p={indicator.responseProtocol.warning} tone="warning" />
              <ProtocolBlock p={indicator.responseProtocol.critical} tone="critical" />
            </div>
          </div>

          {indicator.history && indicator.history.length > 0 ? (
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Historical trend (scenario/project data)
              </p>
              <div className="mt-2 h-44 w-full rounded-lg border border-slate-200 bg-slate-50/40 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={indicator.history} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      cursor={{ fill: "#f8fafc" }}
                      contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: "#e2e8f0" }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#7f1d1d" name={indicator.unit} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Trend shown for context only; values follow the indicator&apos;s stated data status.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export function RiskIndicatorsSummaryCards() {
  const summary = useMemo(() => {
    const total = RISK_INDICATORS.length;
    let normal = 0;
    let warning = 0;
    let critical = 0;
    let leading = 0;
    for (const ind of RISK_INDICATORS) {
      const st = evaluateIndicatorStatus(ind);
      if (st === "normal") normal++;
      else if (st === "warning") warning++;
      else critical++;
      if (ind.classification === "LEADING") leading++;
    }
    return {
      total,
      normal,
      warning,
      critical,
      leading,
      leadingPct: Math.round((leading / total) * 100),
    };
  }, []);

  const cards = [
    { label: "Total indicators monitored", value: String(summary.total), tone: "slate" as const, note: "Active risk indicators in this view" },
    { label: "Normal", value: String(summary.normal), tone: "emerald" as const, note: "Within operating threshold" },
    { label: "Warning", value: String(summary.warning), tone: "amber" as const, note: "Needs review / mitigation" },
    { label: "Critical", value: String(summary.critical), tone: "rose" as const, note: "Immediate escalation required" },
    { label: "Leading indicators", value: `${summary.leadingPct}%`, tone: "indigo" as const, note: `${summary.leading} of ${summary.total} are leading (target ≥ 50%)` },
  ];

  const toneClass: Record<string, string> = {
    slate: "border-slate-200 bg-white",
    emerald: "border-emerald-200 bg-emerald-50/40",
    amber: "border-amber-200 bg-amber-50/40",
    rose: "border-rose-200 bg-rose-50/40",
    indigo: "border-indigo-200 bg-indigo-50/40",
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((c) => (
        <article key={c.label} className={`rounded-xl border p-4 shadow-sm ${toneClass[c.tone]}`}>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{c.label}</p>
          <p className="mt-2 text-2xl font-semibold text-slate-950">{c.value}</p>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">{c.note}</p>
        </article>
      ))}
    </div>
  );
}

export function RiskIndicatorsExecutiveSummary() {
  const items = useMemo(() => {
    return RISK_INDICATORS.map((ind) => ({ ind, status: evaluateIndicatorStatus(ind) }))
      .sort((a, b) => statusRank(a.status) - statusRank(b.status))
      .slice(0, 4);
  }, []);
  const counts = useMemo(() => {
    let normal = 0, warning = 0, critical = 0, leading = 0;
    for (const ind of RISK_INDICATORS) {
      const st = evaluateIndicatorStatus(ind);
      if (st === "normal") normal++; else if (st === "warning") warning++; else critical++;
      if (ind.classification === "LEADING") leading++;
    }
    return { normal, warning, critical, leading, total: RISK_INDICATORS.length, leadingPct: Math.round((leading / RISK_INDICATORS.length) * 100) };
  }, []);

  return (
    <section aria-labelledby="exec-risk-indicators-heading" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-maroon-700">Risk Indicators &amp; Early Warning</p>
          <h3 id="exec-risk-indicators-heading" className="mt-1 text-lg font-semibold tracking-tight text-slate-950">
            Indicator status summary
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            {counts.total} indicators monitored · {counts.leadingPct}% leading ({counts.leading}/{counts.total}) · {counts.critical} critical · {counts.warning} warning · {counts.normal} normal.
          </p>
        </div>
        <a href="/country-risk#risk-indicators" className="rounded-md border border-maroon-200 bg-white px-3 py-1.5 text-xs font-semibold text-maroon-800 hover:bg-maroon-50">
          View all indicators
        </a>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map(({ ind, status }) => {
          const st = STATUS_STYLES[status];
          return (
            <div key={ind.id} className={`rounded-lg border p-3 ${st.border} ${st.bg}`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${st.pill}`}>{st.label}</span>
                <span className="text-[10px] font-medium text-slate-500">{ind.classification}</span>
              </div>
              <p className="mt-2 text-xs font-semibold leading-4 text-slate-900">{ind.name}</p>
              <p className="mt-1 text-[11px] text-slate-600">Current: <span className="font-medium">{ind.currentValueDisplay}</span></p>
              <p className="mt-1 text-[10px] text-slate-500">{ind.dataStatus}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[10px] leading-4 text-slate-500">
        Mix of live-source-referenced, project-derived, and scenario-assumption indicators. See Country Risk for full thresholds, sources, and response protocols.
      </p>
    </section>
  );
}
export default function RiskIndicatorsSection() {
  const [category, setCategory] = useState<"All" | IndicatorCategory>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | IndicatorStatus>("All");
  const [classification, setClassification] = useState<"All" | "LEADING" | "LAGGING">("All");

  const enriched = useMemo(
    () =>
      RISK_INDICATORS.map((ind) => ({
        ind,
        status: evaluateIndicatorStatus(ind),
      })),
    [],
  );

  const filtered = useMemo(() => {
    return enriched
      .filter(({ ind, status }) => {
        if (category !== "All" && ind.category !== category) return false;
        if (statusFilter !== "All" && status !== statusFilter) return false;
        if (classification !== "All" && ind.classification !== classification) return false;
        return true;
      })
      .sort((a, b) => statusRank(a.status) - statusRank(b.status));
  }, [enriched, category, statusFilter, classification]);

  const statusCounts = useMemo(() => {
    const c = { normal: 0, warning: 0, critical: 0 };
    for (const { status } of enriched) c[status]++;
    return c;
  }, [enriched]);

  const chartData = [
    { name: "Normal", value: statusCounts.normal, fill: STATUS_STYLES.normal.chart },
    { name: "Warning", value: statusCounts.warning, fill: STATUS_STYLES.warning.chart },
    { name: "Critical", value: statusCounts.critical, fill: STATUS_STYLES.critical.chart },
  ];

  const leadingCount = enriched.filter((e) => e.ind.classification === "LEADING").length;
  const leadingPct = Math.round((leadingCount / enriched.length) * 100);

  return (
    <section id="risk-indicators" aria-labelledby="risk-indicators-heading" className="space-y-5 scroll-mt-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-maroon-700">
            Risk Indicators &amp; Early Warning
          </p>
          <h3 id="risk-indicators-heading" className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
            Monitored indicators for the Mexico brake-hose fittings supply chain
          </h3>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
            Each indicator below satisfies the five design standards: named source + URL, explicit update
            frequency (source vs. dashboard), LEADING/LAGGING classification, three numeric thresholds with
            units, and a defined response protocol per threshold. Values are labeled by data status (live /
            project-derived / scenario assumption).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StateBadge state="Mixed data" />
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
            {leadingPct}% leading ({leadingCount}/{enriched.length})
          </span>
        </div>
      </div>

      <RiskIndicatorsSummaryCards />

      <div className="grid gap-5 xl:grid-cols-12">
        <ChartCard
          title="Risk status distribution"
          description="Current indicator count by status (evaluated against project-defined numeric thresholds)."
          footer="Status reflects the current indicator value vs. its Normal/Warning/Critical numeric cutoffs. Not a probability or live incident feed."
          className="xl:col-span-4"
        >
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip cursor={{ fill: "#f8fafc" }} contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: "#e2e8f0" }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Indicators">
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full bg-emerald-50 px-2 py-1 font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">Normal: {statusCounts.normal}</span>
            <span className="rounded-full bg-amber-50 px-2 py-1 font-medium text-amber-700 ring-1 ring-inset ring-amber-200">Warning: {statusCounts.warning}</span>
            <span className="rounded-full bg-rose-50 px-2 py-1 font-medium text-rose-700 ring-1 ring-inset ring-rose-200">Critical: {statusCounts.critical}</span>
          </div>
        </ChartCard>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Indicator design standards (applied to every indicator)</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 text-xs leading-5 text-slate-600">
            <li className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"><span className="font-semibold text-slate-800">1. Named source:</span> exact indicator name, authoritative organization, direct URL, and how the source provides the information.</li>
            <li className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"><span className="font-semibold text-slate-800">2. Update frequency:</span> source publication frequency and dashboard refresh frequency shown separately (real-time/daily/weekly/monthly/quarterly).</li>
            <li className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"><span className="font-semibold text-slate-800">3. Leading vs. lagging:</span> each indicator labeled; {leadingPct}% are LEADING (target ≥ 50%).</li>
            <li className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"><span className="font-semibold text-slate-800">4. Three numeric thresholds:</span> Normal/Warning/Critical with numeric cutoffs + units, current value shown, and threshold basis explained.</li>
            <li className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 sm:col-span-2"><span className="font-semibold text-slate-800">5. Response protocol:</span> for each threshold — who is notified, what to investigate, what action to take, and response time. Roles used: Logistics Manager, Procurement Manager, Supply Chain Analyst, Supplier Quality Manager, Finance Manager.</li>
          </ul>
          <p className="mt-3 text-[11px] leading-4 text-slate-500">
            <span className="font-semibold text-slate-600">Data transparency: </span>
            {INDICATOR_POLICY_NOTE} Last reviewed: {INDICATOR_LAST_REVIEWED}.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">Indicator register</p>
            <p className="text-xs text-slate-500">Showing {filtered.length} of {enriched.length} indicators. Expand a card for thresholds, source details, and response protocols.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="text-[11px] text-slate-600">
              <span className="mb-1 block font-medium">Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value as "All" | IndicatorCategory)} className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="text-[11px] text-slate-600">
              <span className="mb-1 block font-medium">Status</span>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "All" | IndicatorStatus)} className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800">
                <option value="All">All</option>
                <option value="normal">Normal</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
              </select>
            </label>
            <label className="text-[11px] text-slate-600">
              <span className="mb-1 block font-medium">Classification</span>
              <select value={classification} onChange={(e) => setClassification(e.target.value as "All" | "LEADING" | "LAGGING")} className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800">
                <option value="All">All</option>
                <option value="LEADING">Leading</option>
                <option value="LAGGING">Lagging</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {filtered.map(({ ind }) => (
            <IndicatorCard key={ind.id} indicator={ind} />
          ))}
          {filtered.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">No indicators match the selected filters.</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}



