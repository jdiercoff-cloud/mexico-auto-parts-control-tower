"use client";

import { useState } from "react";
import { documentationItems } from "@/data/supplier-management";
import { VerificationBadge } from "./supplier-badges";

export default function DocumentationChecklist() {
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);

  function toggleReview(id: string) {
    setReviewedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  return (
    <section className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Certifications & documentation
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-slate-950">
            Items needing verification
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            No certification is claimed. Checkboxes only track local prototype
            review.
          </p>
        </div>
        <VerificationBadge state="Requires verification" />
      </div>

      <ul className="mt-5 flex-1 space-y-2.5">
        {documentationItems.map((item) => {
          const reviewed = reviewedIds.includes(item.id);

          return (
            <li
              key={item.id}
              className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
            >
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={reviewed}
                  onChange={() => toggleReview(item.id)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-maroon-700 focus:ring-maroon-500"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-5 text-slate-900">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                    {item.detail}
                  </span>
                </span>
              </label>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  {item.appliesTo}
                </span>
                <div className="flex items-center gap-2">
                  {reviewed ? (
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-sky-700">
                      Local review noted
                    </span>
                  ) : null}
                  <VerificationBadge state={item.state} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">
        Marking an item here does not confirm it. External evidence and an
        internal approval are still required.
      </p>
    </section>
  );
}
