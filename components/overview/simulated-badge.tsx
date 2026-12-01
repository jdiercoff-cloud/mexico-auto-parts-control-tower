interface SimulatedBadgeProps {
  className?: string;
  compact?: boolean;
}

export default function SimulatedBadge({
  className = "",
  compact = false,
}: SimulatedBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 font-semibold uppercase tracking-wide text-amber-800 ${
        compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
      } ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      {compact ? "Simulated" : "Simulated data"}
    </span>
  );
}
