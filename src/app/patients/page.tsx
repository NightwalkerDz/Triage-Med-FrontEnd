"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { deletePatient, fetchPatients } from "@/lib/api";
import { formatHeure } from "@/lib/urgence";
import { UrgenceBadge } from "@/components/UrgenceBadge";
import { useTriageConfig } from "@/providers/TriageConfigProvider";

export default function PatientsPage() {
  const queryClient = useQueryClient();
  const { levels } = useTriageConfig();
  const [filtre, setFiltre] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["patients", filtre],
    queryFn: () => fetchPatients(filtre || undefined),
  });

  const deleteMutation = useMutation({
    mutationFn: deletePatient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients triés</h1>
          <p className="text-slate-600">
            Liste triée par urgence puis par heure d&apos;arrivée
          </p>
        </div>
        <Link href="/triage/nouveau" className="btn-primary inline-flex w-fit">
          + Nouveau triage
        </Link>
      </div>

      <div className="mb-4">
        <label className="mr-2 text-sm font-medium text-slate-700">
          Filtrer par urgence :
        </label>
        <select
          className="input-field w-auto min-w-[180px]"
          value={filtre}
          onChange={(e) => setFiltre(e.target.value)}
        >
          <option value="">Tous les niveaux</option>
          {levels.map((level) => (
            <option key={level.code} value={level.code}>
              {level.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading && (
        <p className="text-slate-600">Chargement des patients…</p>
      )}

      {isError && (
        <p className="rounded-lg bg-red-50 p-4 text-red-700">
          Impossible de charger la liste. Vérifiez l&apos;API et la base de
          données.
        </p>
      )}

      {data && data.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          Aucun patient enregistré pour ce filtre.
        </p>
      )}

      {data && data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Nom</th>
                <th className="px-4 py-3 font-semibold">Prénom</th>
                <th className="px-4 py-3 font-semibold">Âge</th>
                <th className="px-4 py-3 font-semibold">Urgence</th>
                <th className="px-4 py-3 font-semibold">Heure</th>
                <th className="px-4 py-3 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {p.nom}
                  </td>
                  <td className="px-4 py-3">{p.prenom}</td>
                  <td className="px-4 py-3">{p.age} ans</td>
                  <td className="px-4 py-3">
                    <UrgenceBadge niveau={p.niveau_urgence} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatHeure(p.heure_arrivee)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/patients/${p.id}`}
                        className="btn-action-view"
                        title="Voir le détail"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </Link>
                      <button
                        onClick={() => {
                          if (confirm(`Supprimer le dossier de ${p.prenom} ${p.nom} ?`)) {
                            deleteMutation.mutate(p.id);
                          }
                        }}
                        className="btn-action-delete"
                        title="Supprimer"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
