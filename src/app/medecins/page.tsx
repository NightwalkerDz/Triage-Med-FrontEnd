"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  createMedecin,
  deactivateMedecin,
  fetchMedecins,
} from "@/lib/api";
import type { MedecinFormData } from "@/lib/types";

const emptyForm: MedecinFormData = {
  nom: "",
  prenom: "",
  specialite: "",
  email: "",
  telephone: "",
};

export default function MedecinsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<MedecinFormData>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["medecins"],
    queryFn: () => fetchMedecins(false),
  });

  const createMutation = useMutation({
    mutationFn: createMedecin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medecins"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setForm(emptyForm);
      setShowForm(false);
      setError(null);
    },
    onError: () => setError("Impossible d'ajouter le médecin."),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateMedecin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medecins"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nom || !form.prenom || !form.specialite) {
      setError("Nom, prénom et spécialité sont obligatoires.");
      return;
    }
    createMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Médecins</h1>
          <p className="text-slate-600">
            Liste des médecins traitants de la clinique
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          {showForm ? "Annuler" : "+ Ajouter un médecin"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-semibold">Nouveau médecin</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom *">
              <input
                className="input-field"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
              />
            </Field>
            <Field label="Prénom *">
              <input
                className="input-field"
                value={form.prenom}
                onChange={(e) => setForm({ ...form, prenom: e.target.value })}
              />
            </Field>
            <Field label="Spécialité *">
              <input
                className="input-field"
                value={form.specialite}
                onChange={(e) =>
                  setForm({ ...form, specialite: e.target.value })
                }
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className="input-field"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="Téléphone">
              <input
                className="input-field"
                value={form.telephone}
                onChange={(e) =>
                  setForm({ ...form, telephone: e.target.value })
                }
              />
            </Field>
          </div>
          {error && (
            <p className="mt-3 text-sm text-red-600">{error}</p>
          )}
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="btn-primary mt-4"
          >
            {createMutation.isPending ? "Enregistrement…" : "Enregistrer"}
          </button>
        </form>
      )}

      {isLoading && <p className="text-slate-600">Chargement…</p>}

      {data && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Médecin</th>
                <th className="px-4 py-3 font-semibold">Spécialité</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((m) => (
                <tr
                  key={m.id}
                  className={`border-b border-slate-100 ${!m.actif ? "opacity-50" : ""}`}
                >
                  <td className="px-4 py-3 font-medium">{m.nom_complet}</td>
                  <td className="px-4 py-3">{m.specialite}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {m.email ?? "—"}
                    {m.telephone ? ` · ${m.telephone}` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        m.actif
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {m.actif ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {m.actif && (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            confirm(
                              `Désactiver ${m.nom_complet} ?`
                            )
                          ) {
                            deactivateMutation.mutate(m.id);
                          }
                        }}
                        className="btn-action-delete"
                        title="Désactiver"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </button>
                    )}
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
