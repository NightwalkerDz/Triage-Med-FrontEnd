"use client";

import type { SymptomCatalog } from "@/lib/types";
import type { UrgencyLevel } from "@/lib/types";
import { getUrgencyStyle } from "@/lib/urgence";

export function SymptomCheckboxes({
  levels,
  catalog,
  selected,
  onChange,
}: {
  levels: UrgencyLevel[];
  catalog: SymptomCatalog;
  selected: string[];
  onChange: (codes: string[]) => void;
}) {
  const toggle = (code: string) => {
    if (selected.includes(code)) {
      onChange(selected.filter((c) => c !== code));
    } else {
      onChange([...selected, code]);
    }
  };

  return (
    <div className="space-y-4">
      {levels.map((level) => {
        const style = getUrgencyStyle(level);
        const symptoms = catalog[level.code] ?? {};

        if (Object.keys(symptoms).length === 0) {
          return null;
        }

        return (
          <section
            key={level.code}
            className={`rounded-xl border p-4 ${style.container}`}
          >
            <h3
              className={`mb-3 flex items-center gap-2 text-lg font-semibold ${style.titleClass}`}
            >
              <span>{style.emoji}</span>
              {level.label}
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(symptoms).map(([code, label]) => (
                <label
                  key={code}
                  className="flex cursor-pointer items-start gap-2 rounded-lg bg-white/80 p-3 text-sm text-slate-700 shadow-sm transition hover:bg-white"
                >
                  <input
                    type="checkbox"
                    className={`mt-0.5 h-4 w-4 shrink-0 ${style.checkbox}`}
                    checked={selected.includes(code)}
                    onChange={() => toggle(code)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
