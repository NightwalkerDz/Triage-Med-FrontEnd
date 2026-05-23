"use client";

import { useQuery } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { fetchTriageConfig } from "@/lib/api";
import { buildLevelsMap } from "@/lib/urgence";
import type { SymptomCatalog, TriageConfig, UrgencyLevel } from "@/lib/types";

interface TriageConfigContextValue {
  levels: UrgencyLevel[];
  catalog: SymptomCatalog;
  levelsByCode: Record<string, UrgencyLevel>;
  isLoading: boolean;
  isError: boolean;
}

const TriageConfigContext = createContext<TriageConfigContextValue | null>(null);

export function TriageConfigProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["triage-config"],
    queryFn: fetchTriageConfig,
    staleTime: 60_000,
  });

  const value = useMemo<TriageConfigContextValue>(() => {
    const config: TriageConfig = data ?? { levels: [], catalog: {} };

    return {
      levels: config.levels,
      catalog: config.catalog,
      levelsByCode: buildLevelsMap(config.levels),
      isLoading,
      isError,
    };
  }, [data, isLoading, isError]);

  return (
    <TriageConfigContext.Provider value={value}>
      {children}
    </TriageConfigContext.Provider>
  );
}

export function useTriageConfig() {
  const ctx = useContext(TriageConfigContext);
  if (!ctx) {
    throw new Error("useTriageConfig must be used within TriageConfigProvider");
  }
  return ctx;
}
