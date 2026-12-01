"use client";

import { useMemo, useState } from "react";
import type { Shipment, ShipmentStatus } from "@/data/shipments";
import {
  filterAndSortShipments,
  getCrossingOptions,
  type ShipmentSort,
} from "@/lib/shipment-filters";
import ShipmentTable from "./shipment-table";

const statusOptions: ShipmentStatus[] = [
  "Planning scenario",
  "At Border",
  "Delayed",
  "Delivered",
];

const sortOptions: Array<{ value: ShipmentSort; label: string }> = [
  { value: "eta-asc", label: "ETA: soonest first" },
  { value: "eta-desc", label: "ETA: latest first" },
  { value: "part-asc", label: "Part: A to Z" },
  { value: "risk-high", label: "Risk: high first" },
];

const labelClass =
  "block text-xs font-semibold uppercase tracking-wide text-slate-500";
const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100";
const buttonClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

export default function ShipmentExplorer({
  shipments,
}: {
  shipments: Shipment[];
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ShipmentStatus | "All">("All");
  const [crossing, setCrossing] = useState("All");
  const [sort, setSort] = useState<ShipmentSort>("eta-asc");

  const crossingOptions = useMemo(
    () => getCrossingOptions(shipments),
    [shipments],
  );

  const visibleShipments = useMemo(
    () =>
      filterAndSortShipments(shipments, {
        query,
        status,
        crossing,
        sort,
      }),
    [shipments, query, status, crossing, sort],
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    status !== "All" ||
    crossing !== "All" ||
    sort !== "eta-asc";

  function clearFilters() {
    setQuery("");
    setStatus("All");
    setCrossing("All");
    setSort("eta-asc");
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label>
            <span className={labelClass}>Search</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Part, number, or supplier"
              className={fieldClass}
            />
          </label>

          <label>
            <span className={labelClass}>Status</span>
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ShipmentStatus | "All")
              }
              className={fieldClass}
            >
              <option value="All">All statuses</option>
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className={labelClass}>Crossing</span>
            <select
              value={crossing}
              onChange={(event) => setCrossing(event.target.value)}
              className={fieldClass}
            >
              <option value="All">All crossings</option>
              {crossingOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className={labelClass}>Sort by</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as ShipmentSort)}
              className={fieldClass}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-900">
              {visibleShipments.length}
            </span>{" "}
            of {shipments.length} shipments
          </p>
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className={buttonClass}
          >
            Clear filters
          </button>
        </div>
      </div>

      {visibleShipments.length > 0 ? (
        <ShipmentTable shipments={visibleShipments} />
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-900">
            No shipments match these filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try a different search or clear the filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
