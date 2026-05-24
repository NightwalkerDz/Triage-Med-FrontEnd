"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { fetchDashboard } from "@/lib/api";
import { formatHeure, getUrgencyStyle } from "@/lib/urgence";
import { UrgenceBadge } from "@/components/UrgenceBadge";

export default function DashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboard,
  });

  if (isLoading) {
    return <p className="text-slate-600">Chargement du tableau de bord…</p>;
  }

  if (isError || !data) {
    return (
      <p className="rounded-lg bg-red-50 p-4 text-red-700">
        Impossible de charger le tableau de bord.
      </p>
    );
  }

  const { stats, recent_patients, urgency_levels } = data;

  const cards = [
    {
      label: "Patients total",
      value: stats.total_patients,
    },
    {
      label: "Aujourd'hui",
      value: stats.patients_aujourdhui,
    },
    {
      label: "Médecins actifs",
      value: stats.total_medecins,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
        <p className="text-slate-600">Vue d&apos;ensemble de l&apos;activité de triage</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-2 text-4xl font-bold text-slate-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Répartition par urgence
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {urgency_levels.map((level) => {
            const cfg = getUrgencyStyle(level);
            const count = stats.urgence_counts[level.code] ?? 0;
            return (
              <div
                key={level.code}
                className={`rounded-xl border-2 p-5 ${cfg.panel} ${cfg.border}`}
              >
                <p className={`text-sm font-semibold ${cfg.text}`}>
                  {cfg.emoji} {level.label}
                </p>
                <p className={`mt-2 text-3xl font-bold ${cfg.text}`}>{count}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Derniers triages
          </h2>
          <Link href="/patients" className="rounded-lg px-3 py-1.5 text-sm font-medium text-medical-600 transition hover:bg-medical-50">
            Voir tout →
          </Link>
        </div>
        {recent_patients.length === 0 ? (
          <p className="p-6 text-slate-500">Aucun patient enregistré.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent_patients.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 hover:bg-slate-50"
              >
                <div>
                  <Link
                    href={`/patients/${p.id}`}
                    className="font-medium text-slate-900 hover:text-medical-600"
                  >
                    {p.prenom} {p.nom}
                  </Link>
                  <p className="text-sm text-slate-500">
                    {formatHeure(p.heure_arrivee)}
                    {p.medecin ? ` · ${p.medecin}` : ""}
                  </p>
                </div>
                <UrgenceBadge niveau={p.niveau_urgence} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/triage/nouveau" className="btn-primary">
          + Nouveau triage
        </Link>
        <Link href="/medecins" className="btn-secondary">
          Gérer les médecins
        </Link>
      </div>
    </div>
  );
}
