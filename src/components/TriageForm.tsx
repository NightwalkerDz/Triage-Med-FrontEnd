"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createPatient, evaluerTriage, fetchMedecins } from "@/lib/api";
import { useTriageConfig } from "@/providers/TriageConfigProvider";
import type { EvaluationResult, PatientFormData } from "@/lib/types";
import { SymptomCheckboxes } from "./SymptomCheckboxes";
import { UrgenceResult } from "./UrgenceResult";

const emptyPatient: PatientFormData = {
  nom: "",
  prenom: "",
  age: 0,
  sexe: "M",
  telephone: "",
  antecedents_medicaux: "",
  medecin_traitant: "",
  medecin_id: null,
};

export function TriageForm() {
  const router = useRouter();
  const [patient, setPatient] = useState<PatientFormData>(emptyPatient);
  const [symptomes, setSymptomes] = useState<string[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { levels, catalog, isLoading, isError } = useTriageConfig();

  const medecinsQuery = useQuery({
    queryKey: ["medecins"],
    queryFn: () => fetchMedecins(true),
  });

  const evaluerMutation = useMutation({
    mutationFn: evaluerTriage,
    onSuccess: (data) => {
      setEvaluation(data);
      setError(null);
    },
    onError: () => setError("Impossible d'évaluer le triage. Vérifiez l'API."),
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!evaluation) throw new Error("Évaluez d'abord le triage");
      return createPatient(patient, symptomes, evaluation.niveau_urgence);
    },
    onSuccess: (data) => {
      router.push(`/patients/${data.id}`);
    },
    onError: () =>
      setError("Impossible d'enregistrer le patient. Vérifiez la base de données."),
  });

  const handleEvaluer = () => {
    if (symptomes.length === 0) {
      setError("Sélectionnez au moins un symptôme.");
      return;
    }
    evaluerMutation.mutate(symptomes);
  };

  const handleSave = () => {
    if (!patient.nom || !patient.prenom || !patient.age) {
      setError("Remplissez les champs obligatoires du patient.");
      return;
    }
    if (!evaluation) {
      setError("Cliquez sur « Évaluer » avant d'enregistrer.");
      return;
    }
    saveMutation.mutate();
  };

  const updatePatient = (
    field: keyof PatientFormData,
    value: string | number | null
  ) => {
    setPatient((prev) => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return <p className="text-slate-600">Chargement des symptômes…</p>;
  }

  if (isError) {
    return (
      <p className="rounded-lg bg-red-50 p-4 text-red-700">
        Impossible de charger les symptômes. Démarrez le serveur Laravel (
        <code className="text-sm">php artisan serve</code>).
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold text-slate-900">
          Informations patient
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom *">
            <input
              className="input-field"
              value={patient.nom}
              onChange={(e) => updatePatient("nom", e.target.value)}
            />
          </Field>
          <Field label="Prénom *">
            <input
              className="input-field"
              value={patient.prenom}
              onChange={(e) => updatePatient("prenom", e.target.value)}
            />
          </Field>
          <Field label="Âge *">
            <input
              type="number"
              min={0}
              max={150}
              className="input-field"
              value={patient.age || ""}
              onChange={(e) =>
                updatePatient("age", parseInt(e.target.value, 10) || 0)
              }
            />
          </Field>
          <Field label="Sexe *">
            <select
              className="input-field"
              value={patient.sexe}
              onChange={(e) =>
                updatePatient("sexe", e.target.value as "M" | "F")
              }
            >
              <option value="M">Masculin</option>
              <option value="F">Féminin</option>
            </select>
          </Field>
          <Field label="Téléphone">
            <input
              className="input-field"
              value={patient.telephone}
              onChange={(e) => updatePatient("telephone", e.target.value)}
            />
          </Field>
          <Field label="Médecin traitant">
            <select
              className="input-field"
              value={patient.medecin_id ?? ""}
              onChange={(e) => {
                const id = e.target.value ? Number(e.target.value) : null;
                const med = medecinsQuery.data?.find((m) => m.id === id);
                setPatient((prev) => ({
                  ...prev,
                  medecin_id: id,
                  medecin_traitant: med?.nom_complet ?? "",
                }));
              }}
            >
              <option value="">— Sélectionner —</option>
              {medecinsQuery.data?.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nom_complet} ({m.specialite})
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Antécédents médicaux">
              <textarea
                className="input-field min-h-[80px]"
                value={patient.antecedents_medicaux}
                onChange={(e) =>
                  updatePatient("antecedents_medicaux", e.target.value)
                }
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold text-slate-900">Symptômes</h2>
        <SymptomCheckboxes
          levels={levels}
          catalog={catalog}
          selected={symptomes}
          onChange={setSymptomes}
        />
      </section>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleEvaluer}
          disabled={evaluerMutation.isPending}
          className="btn-primary"
        >
          {evaluerMutation.isPending ? "Évaluation…" : "Évaluer"}
        </button>
        {evaluation && (
          <button
            type="button"
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="btn-secondary"
          >
            {saveMutation.isPending ? "Enregistrement…" : "Enregistrer"}
          </button>
        )}
      </div>

      {evaluation && <UrgenceResult result={evaluation} />}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}
