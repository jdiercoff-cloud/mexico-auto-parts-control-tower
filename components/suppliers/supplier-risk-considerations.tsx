import { supplierRiskConsiderations } from "@/data/supplier-management";
import { VerificationBadge } from "./supplier-badges";

export default function SupplierRiskConsiderations() {
  return (
    <section className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Supply chain review
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-slate-950">
            Supplier risk considerations
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Qualitative considerations only. No risk score or rating is shown.
          </p>
        </div>
        <VerificationBadge state="Requires verification" />
      </div>

      <div className="mt-5 grid flex-1 gap-3 sm:grid-cols-2">
        {supplierRiskConsiderations.map((item) => (
          <article
            key={item.id}
            className="flex h-full min-w-0 flex-col rounded-lg border border-slate-200 bg-slate-50/60 p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 ring-1 ring-inset ring-slate-200">
                {item.appliesTo}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                Open
              </span>
            </div>

            <h4 className="mt-2 text-sm font-semibold leading-5 text-slate-950">
              {item.title}
            </h4>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              {item.consideration}
            </p>

            <div className="mt-3 flex-1 space-y-2 border-t border-slate-200 pt-3">
              <p className="text-[11px] leading-4 text-slate-500">
                <span className="font-semibold text-slate-700">
                  Information gap:
                </span>{" "}
                {item.informationGap}
              </p>
              <p className="text-[11px] leading-4 text-slate-500">
                <span className="font-semibold text-slate-700">
                  Verification need:
                </span>{" "}
                {item.verificationNeed}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
