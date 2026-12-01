import ScenarioBadge from "@/components/overview/scenario-badge";

interface PageIntroProps {
  headingId: string;
  eyebrow: string;
  title: string;
  description: string;
  badgeLabel?: string;
  note?: string;
}

export default function PageIntro({
  headingId,
  eyebrow,
  title,
  description,
  badgeLabel = "Prototype scenario",
  note,
}: PageIntroProps) {
  return (
    <section aria-labelledby={headingId}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-maroon-700">{eyebrow}</p>
          <h2
            id={headingId}
            className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            {description}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <ScenarioBadge label={badgeLabel} />
          {note ? <p className="text-xs text-slate-500">{note}</p> : null}
        </div>
      </div>
    </section>
  );
}
