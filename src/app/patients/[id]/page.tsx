"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { deletePatient, fetchPatient } from "@/lib/api";
import { formatHeure } from "@/lib/urgence";
import { UrgenceBadge } from "@/components/UrgenceBadge";
import { UrgenceResult } from "@/components/UrgenceResult";

export default function PatientDetailPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useParams();
  const id = params.id as string;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["patient", id],
    queryFn: () => fetchPatient(id),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deletePatient(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      router.push("/patients");
    },
  });

  if (isLoading) {
    return <p className="text-slate-600">Chargement du dossier…</p>;
  }

  if (isError || !data) {
    return (
      <div>
        <p className="rounded-lg bg-red-50 p-4 text-red-700">
          Patient introuvable ou erreur API.
        </p>
        <Link href="/patients" className="mt-4 inline-block text-medical-600">
          ← Retour à la liste
        </Link>
      </div>
    );
  }

  const symptomesList = Object.entries(data.triage.symptomes_libelles);

  return (
    <div className="space-y-6">
      <Link
        href="/patients"
        className="inline-flex text-sm font-medium text-medical-600 hover:underline"
      >
        ← Retour à la liste
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {data.prenom} {data.nom}
          </h1>
          <p className="text-slate-600">
            {data.age} ans — {data.sexe === "M" ? "Homme" : "Femme"} — Arrivée{" "}
            {formatHeure(data.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <UrgenceBadge niveau={data.triage.niveau_urgence} className="text-sm" />
          <button
            onClick={() => {
              if (confirm(`Supprimer définitivement le dossier de ${data.prenom} ${data.nom} ?`)) {
                deleteMutation.mutate();
              }
            }}
            className="btn-action-delete"
            title="Supprimer le dossier"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Informations patient
        </h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          <Info label="Téléphone" value={data.telephone ?? "—"} />
          <Info
            label="Médecin traitant"
            value={
              data.medecin?.nom_complet ??
              data.medecin_traitant ??
              "—"
            }
          />
          {data.medecin?.specialite && (
            <Info label="Spécialité" value={data.medecin.specialite} />
          )}
          <div className="sm:col-span-2">
            <Info
              label="Antécédents médicaux"
              value={data.antecedents_medicaux ?? "—"}
            />
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Symptômes cochés
        </h2>
        {symptomesList.length === 0 ? (
          <p className="text-slate-500">Aucun symptôme enregistré.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {symptomesList.map(([code, label]) => (
              <li
                key={code}
                className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700"
              >
                {label}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          Résultat du triage
        </h2>
        <UrgenceResult
          result={{
            niveau_urgence: data.triage.niveau_urgence,
            niveau_urgence_libelle: data.triage.niveau_urgence_libelle,
            symptomes_declencheurs: data.triage.symptomes_declencheurs,
            regle_appliquee: data.triage.regle_appliquee,
          }}
        />
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-slate-900">{value}</dd>
    </div>
  );
}
