import type { EvaluationResult } from "@/lib/types";
import { useTriageConfig } from "@/providers/TriageConfigProvider";
import { getUrgencyStyle } from "@/lib/urgence";

export function UrgenceResult({ result }: { result: EvaluationResult }) {
  const { levelsByCode } = useTriageConfig();
  const config = getUrgencyStyle(levelsByCode[result.niveau_urgence]);
  const declencheurs = Object.values(result.symptomes_declencheurs);

  return (
    <div
      className={`rounded-xl border-2 p-6 ${config.panel} ${config.border}`}
    >
      <p className={`text-center text-3xl font-bold sm:text-4xl ${config.text}`}>
        {config.emoji} {config.label}
      </p>
      <p className="mt-3 text-center text-sm text-slate-600">
        {result.niveau_urgence_libelle}
      </p>
      {declencheurs.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-slate-700">
            Symptômes déclencheurs :
          </p>
          <ul className="mt-2 list-inside list-disc text-sm text-slate-700">
            {declencheurs.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 rounded-lg bg-white/70 p-3 text-sm text-slate-700">
        <span className="font-semibold">Règle appliquée : </span>
        {result.regle_appliquee}
      </p>
    </div>
  );
}
