import { useTriageConfig } from "@/providers/TriageConfigProvider";
import { getUrgencyStyle } from "@/lib/urgence";

export function UrgenceBadge({
  niveau,
  className = "",
}: {
  niveau: string;
  className?: string;
}) {
  const { levelsByCode } = useTriageConfig();
  const config = getUrgencyStyle(levelsByCode[niveau]);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${config.badge} ${className}`}
    >
      <span>{config.emoji}</span>
      {config.label}
    </span>
  );
}
