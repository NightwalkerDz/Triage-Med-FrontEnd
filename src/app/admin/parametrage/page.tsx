"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  createSymptom,
  createUrgencyLevel,
  deleteSymptom,
  deleteUrgencyLevel,
  fetchAdminSymptoms,
  fetchAdminUrgencyLevels,
  updateSymptom,
  updateUrgencyLevel,
} from "@/lib/api";
import { THEME_OPTIONS, URGENCY_EMOJIS, getUrgencyStyle } from "@/lib/urgence";
import type {
  SymptomFormData,
  UrgencyLevelFormData,
  UrgencyTheme,
} from "@/lib/types";
import { useAuth } from "@/providers/AuthProvider";

const emptyLevel: UrgencyLevelFormData = {
  code: "",
  label: "",
  priority: 1,
  emoji: "🔴",
  theme: "red",
  regle_appliquee: "",
  actif: true,
  sort_order: 0,
};

const emptySymptom: SymptomFormData = {
  code: "",
  label: "",
  urgency_level_id: 0,
  actif: true,
  sort_order: 0,
};

export default function ParametragePage() {
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"urgences" | "symptomes">("urgences");
  const [showLevelForm, setShowLevelForm] = useState(false);
  const [showSymptomForm, setShowSymptomForm] = useState(false);
  const [levelForm, setLevelForm] = useState<UrgencyLevelFormData>(emptyLevel);
  const [symptomForm, setSymptomForm] = useState<SymptomFormData>(emptySymptom);
  const [editingLevelId, setEditingLevelId] = useState<number | null>(null);
  const [editingSymptomId, setEditingSymptomId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const levelsQuery = useQuery({
    queryKey: ["admin-urgency-levels"],
    queryFn: fetchAdminUrgencyLevels,
    enabled: user?.role === "admin",
  });

  const symptomsQuery = useQuery({
    queryKey: ["admin-symptoms"],
    queryFn: fetchAdminSymptoms,
    enabled: user?.role === "admin",
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-urgency-levels"] });
    queryClient.invalidateQueries({ queryKey: ["admin-symptoms"] });
    queryClient.invalidateQueries({ queryKey: ["triage-config"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const createLevelMutation = useMutation({
    mutationFn: createUrgencyLevel,
    onSuccess: () => {
      invalidateAll();
      resetLevelForm();
      setError(null);
    },
    onError: () => setError("Impossible d'enregistrer le niveau d'urgence."),
  });

  const updateLevelMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<UrgencyLevelFormData>;
    }) => updateUrgencyLevel(id, data),
    onSuccess: () => {
      invalidateAll();
      resetLevelForm();
      setError(null);
    },
    onError: () => setError("Impossible de modifier le niveau d'urgence."),
  });

  const deleteLevelMutation = useMutation({
    mutationFn: deleteUrgencyLevel,
    onSuccess: invalidateAll,
  });

  const createSymptomMutation = useMutation({
    mutationFn: createSymptom,
    onSuccess: () => {
      invalidateAll();
      resetSymptomForm();
      setError(null);
    },
    onError: () => setError("Impossible d'enregistrer le symptôme."),
  });

  const updateSymptomMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<SymptomFormData>;
    }) => updateSymptom(id, data),
    onSuccess: () => {
      invalidateAll();
      resetSymptomForm();
      setError(null);
    },
    onError: () => setError("Impossible de modifier le symptôme."),
  });

  const deleteSymptomMutation = useMutation({
    mutationFn: deleteSymptom,
    onSuccess: invalidateAll,
  });

  const resetLevelForm = () => {
    setLevelForm(emptyLevel);
    setEditingLevelId(null);
    setShowLevelForm(false);
  };

  const resetSymptomForm = () => {
    const firstLevelId = levelsQuery.data?.[0]?.id ?? 0;
    setSymptomForm({ ...emptySymptom, urgency_level_id: firstLevelId });
    setEditingSymptomId(null);
    setShowSymptomForm(false);
  };

  if (!user || user.role !== "admin") {
    return <p className="text-slate-600">Accès réservé aux administrateurs…</p>;
  }

  const handleLevelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!levelForm.code || !levelForm.label) {
      setError("Code et libellé sont obligatoires pour le niveau.");
      return;
    }
    if (editingLevelId) {
      updateLevelMutation.mutate({ id: editingLevelId, data: levelForm });
    } else {
      createLevelMutation.mutate(levelForm);
    }
  };

  const handleSymptomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomForm.code || !symptomForm.label || !symptomForm.urgency_level_id) {
      setError("Code, libellé et niveau d'urgence sont obligatoires.");
      return;
    }
    if (editingSymptomId) {
      updateSymptomMutation.mutate({ id: editingSymptomId, data: symptomForm });
    } else {
      createSymptomMutation.mutate(symptomForm);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Paramétrage du triage</h1>
        <p className="text-slate-600">
          Gérez les niveaux d&apos;urgence et les symptômes associés
        </p>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <TabButton
          active={tab === "urgences"}
          onClick={() => setTab("urgences")}
          label="Niveaux d'urgence"
        />
        <TabButton
          active={tab === "symptomes"}
          onClick={() => setTab("symptomes")}
          label="Symptômes"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {tab === "urgences" && (
        <section className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              className="btn-add"
              onClick={() => {
                resetLevelForm();
                setShowLevelForm(true);
              }}
            >
              + Ajouter un niveau
            </button>
          </div>

          {showLevelForm && (
            <form
              onSubmit={handleLevelSubmit}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="mb-4 text-lg font-semibold">
                {editingLevelId ? "Modifier le niveau" : "Nouveau niveau d'urgence"}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Code * (ex: immediat)">
                  <input
                    className="input-field"
                    value={levelForm.code}
                    disabled={!!editingLevelId}
                    onChange={(e) =>
                      setLevelForm({
                        ...levelForm,
                        code: e.target.value.toLowerCase().replace(/\s+/g, "_"),
                      })
                    }
                    placeholder="immediat"
                  />
                </Field>
                <Field label="Libellé *">
                  <input
                    className="input-field"
                    value={levelForm.label}
                    onChange={(e) =>
                      setLevelForm({ ...levelForm, label: e.target.value })
                    }
                  />
                </Field>
                <Field label="Priorité * (1 = plus urgent)">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    className="input-field"
                    value={levelForm.priority}
                    onChange={(e) =>
                      setLevelForm({
                        ...levelForm,
                        priority: parseInt(e.target.value, 10) || 1,
                      })
                    }
                  />
                </Field>
                <Field label="Emoji">
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {URGENCY_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() =>
                          setLevelForm({ ...levelForm, emoji })
                        }
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg transition ${
                          levelForm.emoji === emoji
                            ? "bg-medical-600 ring-2 ring-medical-300"
                            : "bg-slate-100 hover:bg-slate-200"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Couleur">
                  <select
                    className="input-field"
                    value={levelForm.theme}
                    onChange={(e) =>
                      setLevelForm({
                        ...levelForm,
                        theme: e.target.value as UrgencyTheme,
                      })
                    }
                  >
                    {THEME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Ordre d'affichage">
                  <input
                    type="number"
                    min={0}
                    className="input-field"
                    value={levelForm.sort_order ?? 0}
                    onChange={(e) =>
                      setLevelForm({
                        ...levelForm,
                        sort_order: parseInt(e.target.value, 10) || 0,
                      })
                    }
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Règle appliquée (message lors de l'évaluation)">
                    <textarea
                      className="input-field min-h-[80px]"
                      value={levelForm.regle_appliquee}
                      onChange={(e) =>
                        setLevelForm({
                          ...levelForm,
                          regle_appliquee: e.target.value,
                        })
                      }
                    />
                  </Field>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={levelForm.actif ?? true}
                    onChange={(e) =>
                      setLevelForm({ ...levelForm, actif: e.target.checked })
                    }
                  />
                  Actif
                </label>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="submit"
                  className={editingLevelId ? "btn-edit" : "btn-add"}
                >
                  {editingLevelId ? "Mettre à jour" : "Enregistrer"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={resetLevelForm}
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          {levelsQuery.isLoading && (
            <p className="text-slate-600">Chargement des niveaux…</p>
          )}

          {levelsQuery.data && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Niveau</th>
                    <th className="px-4 py-3 font-semibold">Code</th>
                    <th className="px-4 py-3 font-semibold">Priorité</th>
                    <th className="px-4 py-3 font-semibold">Symptômes</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                    <th className="px-4 py-3 text-center font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {levelsQuery.data.map((level) => {
                    const style = getUrgencyStyle(level);
                    return (
                      <tr
                        key={level.id}
                        className={`border-b border-slate-100 ${!level.actif ? "opacity-50" : ""}`}
                      >
                        <td className="px-4 py-3">
                          <span className={`font-medium ${style.text}`}>
                            {level.emoji} {level.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{level.code}</td>
                        <td className="px-4 py-3">{level.priority}</td>
                        <td className="px-4 py-3">{level.symptoms_count ?? 0}</td>
                        <td className="px-4 py-3">
                          {level.actif ? "Actif" : "Inactif"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              className="btn-action-edit"
                              title="Modifier"
                              onClick={() => {
                                setEditingLevelId(level.id);
                                setLevelForm({
                                  code: level.code,
                                  label: level.label,
                                  priority: level.priority,
                                  emoji: level.emoji,
                                  theme: level.theme,
                                  regle_appliquee: level.regle_appliquee ?? "",
                                  actif: level.actif,
                                  sort_order: level.sort_order,
                                });
                                setShowLevelForm(true);
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="btn-action-delete"
                              title="Supprimer"
                              onClick={() => {
                                if (
                                  confirm(
                                    `Supprimer le niveau « ${level.label} » ?`
                                  )
                                ) {
                                  deleteLevelMutation.mutate(level.id);
                                }
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "symptomes" && (
        <section className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              className="btn-add"
              onClick={() => {
                const firstLevelId = levelsQuery.data?.[0]?.id ?? 0;
                setSymptomForm({ ...emptySymptom, urgency_level_id: firstLevelId });
                setEditingSymptomId(null);
                setShowSymptomForm(true);
              }}
            >
              + Ajouter un symptôme
            </button>
          </div>

          {showSymptomForm && (
            <form
              onSubmit={handleSymptomSubmit}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="mb-4 text-lg font-semibold">
                {editingSymptomId ? "Modifier le symptôme" : "Nouveau symptôme"}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Code * (ex: toux_fievre)">
                  <input
                    className="input-field"
                    value={symptomForm.code}
                    disabled={!!editingSymptomId}
                    onChange={(e) =>
                      setSymptomForm({
                        ...symptomForm,
                        code: e.target.value.toLowerCase().replace(/\s+/g, "_"),
                      })
                    }
                  />
                </Field>
                <Field label="Libellé *">
                  <input
                    className="input-field"
                    value={symptomForm.label}
                    onChange={(e) =>
                      setSymptomForm({ ...symptomForm, label: e.target.value })
                    }
                  />
                </Field>
                <Field label="Niveau d'urgence *">
                  <select
                    className="input-field"
                    value={symptomForm.urgency_level_id || ""}
                    onChange={(e) =>
                      setSymptomForm({
                        ...symptomForm,
                        urgency_level_id: Number(e.target.value),
                      })
                    }
                  >
                    <option value="">— Sélectionner —</option>
                    {levelsQuery.data?.map((level) => (
                      <option key={level.id} value={level.id}>
                        {level.emoji} {level.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Ordre d'affichage">
                  <input
                    type="number"
                    min={0}
                    className="input-field"
                    value={symptomForm.sort_order ?? 0}
                    onChange={(e) =>
                      setSymptomForm({
                        ...symptomForm,
                        sort_order: parseInt(e.target.value, 10) || 0,
                      })
                    }
                  />
                </Field>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={symptomForm.actif ?? true}
                    onChange={(e) =>
                      setSymptomForm({ ...symptomForm, actif: e.target.checked })
                    }
                  />
                  Actif
                </label>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="submit"
                  className={editingSymptomId ? "btn-edit" : "btn-add"}
                >
                  {editingSymptomId ? "Mettre à jour" : "Enregistrer"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={resetSymptomForm}
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          {symptomsQuery.isLoading && (
            <p className="text-slate-600">Chargement des symptômes…</p>
          )}

          {symptomsQuery.data && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Symptôme</th>
                    <th className="px-4 py-3 font-semibold">Code</th>
                    <th className="px-4 py-3 font-semibold">Urgence</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                    <th className="px-4 py-3 text-center font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {symptomsQuery.data.map((symptom) => (
                    <tr
                      key={symptom.id}
                      className={`border-b border-slate-100 ${!symptom.actif ? "opacity-50" : ""}`}
                    >
                      <td className="px-4 py-3 font-medium">{symptom.label}</td>
                      <td className="px-4 py-3 font-mono text-xs">{symptom.code}</td>
                      <td className="px-4 py-3">
                        {symptom.urgency_level
                          ? `${symptom.urgency_level.label}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {symptom.actif ? "Actif" : "Inactif"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            className="btn-action-edit"
                            title="Modifier"
                            onClick={() => {
                              setEditingSymptomId(symptom.id);
                              setSymptomForm({
                                code: symptom.code,
                                label: symptom.label,
                                urgency_level_id: symptom.urgency_level_id,
                                actif: symptom.actif,
                                sort_order: symptom.sort_order,
                              });
                              setShowSymptomForm(true);
                            }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="btn-action-delete"
                            title="Supprimer"
                            onClick={() => {
                              if (
                                confirm(
                                  `Supprimer le symptôme « ${symptom.label} » ?`
                                )
                              ) {
                                deleteSymptomMutation.mutate(symptom.id);
                              }
                            }}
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
        </section>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
        active
          ? "border-medical-600 text-medical-600"
          : "border-transparent text-slate-500 hover:text-slate-700"
      }`}
    >
      {label}
    </button>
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
